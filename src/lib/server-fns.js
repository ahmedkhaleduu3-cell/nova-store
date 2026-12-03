import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const OWNER_EMAIL = "ahmedkhaleduu3@gmail.com";

const isAdminUser = (user) =>
  user?.role === "admin" || String(user?.email || "").toLowerCase() === OWNER_EMAIL;

const STATUS_LABELS = {
  new: "جديد",
  reviewing: "قيد المراجعة",
  accepted: "مقبول",
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
  rejected: "مرفوض",
};

const STATUS_VALUES = ["new", "reviewing", "accepted", "in_progress", "completed", "rejected"];

function makeOrderNumber() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `NV-${stamp}${rand}`;
}

function round(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

async function findActiveDiscount(service, rawCode) {
  const code = String(rawCode || "").trim().toUpperCase();
  if (!code) return null;
  const rows = await service.entities.DiscountCode.filter({ code });
  const found = (rows || []).find((row) => row.is_active !== false);
  if (!found) return null;
  if (found.expires_at && new Date(found.expires_at).getTime() < Date.now()) return null;
  if (Number(found.max_uses) > 0 && Number(found.used_count || 0) >= Number(found.max_uses)) return null;
  return found;
}

export const claimOwnerRole = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const email = String(context.user.email || "").toLowerCase();
    if (email !== OWNER_EMAIL || context.user.role === "admin") return { promoted: false };
    const service = context.getBase44().asServiceRole;
    await service.entities.User.update(context.user.id, { role: "admin" });
    return { promoted: true };
  });

export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      items: z
        .array(
          z.object({
            product_id: z.string().min(1).max(80),
            qty: z.number().int().min(1).max(50),
            fields: z.record(z.string(), z.string().max(500)).optional(),
          }),
        )
        .min(1)
        .max(25),
      payment_method_id: z.string().min(1).max(80),
      customer_name: z.string().min(2).max(120),
      customer_phone: z.string().max(40).optional().default(""),
      customer_discord: z.string().max(80).optional().default(""),
      note: z.string().max(800).optional().default(""),
      discount_code: z.string().max(40).optional().default(""),
      transfer_reference: z.string().max(60).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;

    const resolved = [];
    for (const item of data.items) {
      let product = null;
      try {
        product = await service.entities.Product.get(item.product_id);
      } catch {
        product = null;
      }
      if (!product || product.is_active === false) {
        throw new Error("إحدى الخدمات لم تعد متاحة، حدّث السلة وحاول مرة أخرى");
      }
      resolved.push({ product, qty: item.qty, fields: item.fields || {} });
    }

    let method = null;
    try {
      method = await service.entities.PaymentMethod.get(data.payment_method_id);
    } catch {
      method = null;
    }
    if (!method || method.is_active === false) {
      throw new Error("طريقة الدفع غير متاحة حالياً");
    }

    const currency = resolved[0].product.currency || "EGP";
    const subtotal = round(
      resolved.reduce((sum, entry) => sum + Number(entry.product.price || 0) * entry.qty, 0),
    );

    let discount = null;
    if (data.discount_code) {
      discount = await findActiveDiscount(service, data.discount_code);
      if (!discount) throw new Error("كود الخصم غير صالح أو منتهي");
      if (Number(discount.min_total) > 0 && subtotal < Number(discount.min_total)) {
        throw new Error(`الحد الأدنى لاستخدام الكود ${discount.min_total}`);
      }
    }
    const discountAmount = discount
      ? round(
          discount.type === "percent"
            ? (subtotal * Number(discount.value || 0)) / 100
            : Math.min(Number(discount.value || 0), subtotal),
        )
      : 0;
    const total = round(Math.max(subtotal - discountAmount, 0));

    const items = resolved.map((entry) => ({
      product_id: entry.product.id,
      name: entry.product.name,
      name_en: entry.product.name_en || entry.product.name,
      price: Number(entry.product.price || 0),
      qty: entry.qty,
      section: entry.product.section,
      image_url: entry.product.image_url || "",
      fields: entry.fields,
    }));

    const user = context.user;
    const order = await context.getBase44().entities.Order.create({
      order_number: makeOrderNumber(),
      user_id: user.id,
      customer_name: data.customer_name,
      customer_email: user.email,
      customer_phone: data.customer_phone,
      customer_discord: data.customer_discord,
      note: data.note,
      payment_note: data.transfer_reference,
      items,
      subtotal,
      discount_code: discount ? discount.code : "",
      discount_amount: discountAmount,
      total,
      currency,
      payment_method_id: method.id,
      payment_method_name: method.name,
      status: "new",
      history: [{ status: "new", note: "تم إنشاء الطلب", date: new Date().toISOString() }],
    });

    if (discount) {
      await service.entities.DiscountCode.update(discount.id, {
        used_count: Number(discount.used_count || 0) + 1,
      });
    }

    await service.entities.Notification.create({
      user_id: user.id,
      title: "تم استلام طلبك",
      message: `طلبك ${order.order_number} وصلنا بنجاح. ارفع إثبات الدفع ليبدأ التنفيذ.`,
      order_id: order.id,
      type: "order",
    });

    return { id: order.id, order_number: order.order_number, total, currency };
  });

export const validateDiscountCode = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ code: z.string().min(1).max(40), subtotal: z.number().min(0) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const discount = await findActiveDiscount(service, data.code);
    if (!discount) return { valid: false, message: "كود الخصم غير صالح أو منتهي" };
    if (Number(discount.min_total) > 0 && data.subtotal < Number(discount.min_total)) {
      return { valid: false, message: `الحد الأدنى لاستخدام الكود ${discount.min_total}` };
    }
    const amount =
      discount.type === "percent"
        ? (data.subtotal * Number(discount.value || 0)) / 100
        : Math.min(Number(discount.value || 0), data.subtotal);
    return { valid: true, code: discount.code, amount: round(amount) };
  });

export const attachPaymentProof = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      order_id: z.string().min(1).max(80),
      file_uri: z.string().min(1).max(1000),
      note: z.string().max(500).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const order = await service.entities.Order.get(data.order_id);
    if (!order || (order.user_id !== context.user.id && order.created_by_id !== context.user.id)) {
      throw new Error("الطلب غير موجود");
    }
    const history = [
      ...(order.history || []),
      { status: "reviewing", note: "تم رفع إثبات الدفع", date: new Date().toISOString() },
    ];
    const updated = await service.entities.Order.update(order.id, {
      payment_proof: data.file_uri,
      payment_note: data.note,
      status: "reviewing",
      history,
    });
    return { status: updated.status };
  });

export const updateOrderStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      order_id: z.string().min(1).max(80),
      status: z.enum(STATUS_VALUES),
      note: z.string().max(600).optional().default(""),
      admin_note: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    if (!isAdminUser(context.user)) throw Object.assign(new Error("غير مصرح"), { status: 403 });
    const service = context.getBase44().asServiceRole;
    const order = await service.entities.Order.get(data.order_id);
    const history = [
      ...(order.history || []),
      { status: data.status, note: data.note || "", date: new Date().toISOString() },
    ];
    const patch = { status: data.status, history };
    if (data.admin_note !== undefined) patch.admin_note = data.admin_note;
    const updated = await service.entities.Order.update(order.id, patch);

    if (order.user_id) {
      await service.entities.Notification.create({
        user_id: order.user_id,
        title: `تحديث حالة الطلب ${order.order_number}`,
        message: `حالة طلبك الآن: ${STATUS_LABELS[data.status]}${data.note ? ` — ${data.note}` : ""}`,
        order_id: order.id,
        type: "order",
      });
    }
    return { status: updated.status };
  });

export const adminDeleteOrder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ order_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    if (!isAdminUser(context.user)) throw Object.assign(new Error("غير مصرح"), { status: 403 });
    const service = context.getBase44().asServiceRole;
    await service.entities.Order.delete(data.order_id);
    return { deleted: true };
  });

export const adminDeleteWebsiteRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ request_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    if (!isAdminUser(context.user)) throw Object.assign(new Error("غير مصرح"), { status: 403 });
    const service = context.getBase44().asServiceRole;
    await service.entities.WebsiteRequest.delete(data.request_id);
    return { deleted: true };
  });

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      order_id: z.string().min(1).max(80),
      product_id: z.string().min(1).max(80),
      rating: z.number().min(1).max(5),
      comment: z.string().max(1000).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const order = await service.entities.Order.get(data.order_id);
    if (!order || (order.user_id !== context.user.id && order.created_by_id !== context.user.id)) {
      throw new Error("الطلب غير موجود");
    }
    if (order.status !== "completed") throw new Error("يمكنك تقييم الخدمة بعد إكمال الطلب");
    const item = (order.items || []).find((entry) => entry.product_id === data.product_id);
    if (!item) throw new Error("الخدمة غير موجودة في هذا الطلب");
    const existing = await service.entities.Review.filter({
      order_id: data.order_id,
      product_id: data.product_id,
    });
    if ((existing || []).length) throw new Error("تم تقييم هذه الخدمة بالفعل");

    const review = await context.getBase44().entities.Review.create({
      product_id: data.product_id,
      product_name: item.name,
      order_id: data.order_id,
      user_name: context.user.full_name || "عميل",
      rating: data.rating,
      comment: data.comment,
      is_approved: false,
    });
    return { id: review.id };
  });

export const adminStats = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (!isAdminUser(context.user)) throw Object.assign(new Error("غير مصرح"), { status: 403 });
    const service = context.getBase44().asServiceRole;
    const ordersPage = await service.entities.Order.list({ sort: "-created_date", limit: 100 });
    const orders = ordersPage.items || [];
    const revenue = orders
      .filter((order) => order.status === "completed")
      .reduce((sum, order) => sum + Number(order.total || 0), 0);
    const pending = orders.filter((order) => ["new", "reviewing"].includes(order.status)).length;
    const inProgress = orders.filter((order) => ["accepted", "in_progress"].includes(order.status)).length;
    const productCount = await service.entities.Product.count({});
    const users = await service.entities.User.list();
    return {
      revenue: round(revenue),
      counts: {
        orders: orders.length,
        pending,
        inProgress,
        products: productCount,
        customers: (users || []).length,
      },
      recent: orders.slice(0, 6),
    };
  });

export const notifyCustomer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      user_id: z.string().min(1).max(80),
      title: z.string().min(1).max(120),
      message: z.string().min(1).max(1000),
    }),
  )
  .handler(async ({ data, context }) => {
    if (!isAdminUser(context.user)) throw Object.assign(new Error("غير مصرح"), { status: 403 });
    const service = context.getBase44().asServiceRole;
    const notification = await service.entities.Notification.create({
      user_id: data.user_id,
      title: data.title,
      message: data.message,
      type: "system",
    });
    return { id: notification.id };
  });

const SITE_TYPE_VALUES = [
  "fashion",
  "restaurants",
  "discord_stores",
  "discord_services",
  "discord_servers",
  "gaming",
  "corporate",
  "personal_brand",
  "electronics",
  "design_services",
  "realestate",
  "booking_services",
];

function makeRequestNumber() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 5);
  return `WR-${stamp}${rand}`;
}

export const createWebsiteRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      site_type: z.enum(SITE_TYPE_VALUES),
      template_id: z.string().max(80).optional().default(""),
      template_name: z.string().max(200).optional().default(""),
      pages_count: z.number().int().min(1).max(200).optional().default(1),
      features: z.array(z.string().max(60)).max(20).optional().default([]),
      style: z.string().max(30).optional().default("modern"),
      palette: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).max(5).optional().default([]),
      palette_name: z.string().max(40).optional().default(""),
      site_email: z.string().max(160).optional().default(""),
      site_phone: z.string().max(40).optional().default(""),
      domain: z.string().max(120).optional().default(""),
      colors_text: z.string().max(160).optional().default(""),
      logo_uri: z.string().max(1000).optional().default(""),
      reference_images: z.array(z.string().max(1000)).max(5).optional().default([]),
      payment_method: z.string().max(40).optional().default("contact"),
      payment_method_name: z.string().max(80).optional().default(""),
      transfer_reference: z.string().max(60).optional().default(""),
      payment_proof: z.string().max(1000).optional().default(""),
      budget: z.number().min(0).max(10000000).optional().default(0),
      currency: z.string().max(8).optional().default("EGP"),
      deadline: z.string().max(40).optional().default(""),
      reference_urls: z.string().max(600).optional().default(""),
      description: z.string().min(10).max(3000),
      customer_name: z.string().min(2).max(120),
      customer_phone: z.string().max(40).optional().default(""),
      customer_discord: z.string().max(80).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const user = context.user;
    const request = await context.getBase44().entities.WebsiteRequest.create({
      ...data,
      request_number: makeRequestNumber(),
      user_id: user.id,
      customer_email: user.email,
      status: "new",
      quote_price: 0,
      history: [{ status: "new", note: "تم إرسال طلب الموقع", date: new Date().toISOString() }],
    });

    await context.getBase44().asServiceRole.entities.Notification.create({
      user_id: user.id,
      title: "تم استلام طلب الموقع",
      message: `طلب الموقع ${request.request_number} وصلنا بنجاح. سنراجعه ونرسل لك عرض السعر.`,
      type: "system",
    });

    return { id: request.id, request_number: request.request_number };
  });

export const updateWebsiteRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      request_id: z.string().min(1).max(80),
      status: z.enum(STATUS_VALUES),
      quote_price: z.number().min(0).max(10000000).optional(),
      admin_note: z.string().max(1000).optional(),
      note: z.string().max(600).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    if (!isAdminUser(context.user)) throw Object.assign(new Error("غير مصرح"), { status: 403 });
    const service = context.getBase44().asServiceRole;
    const request = await service.entities.WebsiteRequest.get(data.request_id);
    const history = [
      ...(request.history || []),
      { status: data.status, note: data.note || "", date: new Date().toISOString() },
    ];
    const patch = { status: data.status, history };
    if (data.quote_price !== undefined) patch.quote_price = data.quote_price;
    if (data.admin_note !== undefined) patch.admin_note = data.admin_note;
    const updated = await service.entities.WebsiteRequest.update(request.id, patch);

    if (request.user_id) {
      const quote = Number(data.quote_price || 0);
      await service.entities.Notification.create({
        user_id: request.user_id,
        title: `تحديث طلب الموقع ${request.request_number}`,
        message: `حالة طلب الموقع الآن: ${STATUS_LABELS[data.status]}${quote > 0 ? ` — عرض السعر ${quote} ${request.currency || "EGP"}` : ""}${data.note ? ` — ${data.note}` : ""}`,
        type: "system",
      });
    }
    return { status: updated.status };
  });

export const rateWebsiteRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      request_id: z.string().min(1).max(80),
      rating: z.number().int().min(1).max(5),
      comment: z.string().max(800).optional().default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const request = await service.entities.WebsiteRequest.get(data.request_id);
    if (!request || (request.user_id !== context.user.id && request.created_by_id !== context.user.id)) {
      throw new Error("الطلب غير موجود");
    }
    if (request.status !== "completed") throw new Error("يمكنك تقييم الخدمة بعد تسليم الموقع");
    if (Number(request.rating) > 0) throw new Error("تم تقييم هذه الخدمة بالفعل");

    const updated = await service.entities.WebsiteRequest.update(request.id, {
      rating: data.rating,
      rating_comment: data.comment,
      rated_at: new Date().toISOString(),
    });
    return { rating: updated.rating };
  });

export const cancelOrder = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ order_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const order = await service.entities.Order.get(data.order_id);
    if (!order || (order.user_id !== context.user.id && order.created_by_id !== context.user.id)) {
      throw new Error("الطلب غير موجود");
    }
    await service.entities.Order.delete(order.id);
    return { deleted: true };
  });

export const cancelWebsiteRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ request_id: z.string().min(1).max(80) }))
  .handler(async ({ data, context }) => {
    const service = context.getBase44().asServiceRole;
    const request = await service.entities.WebsiteRequest.get(data.request_id);
    if (!request || (request.user_id !== context.user.id && request.created_by_id !== context.user.id)) {
      throw new Error("الطلب غير موجود");
    }
    await service.entities.WebsiteRequest.delete(request.id);
    return { deleted: true };
  });

export const listWebsiteRatings = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const service = context.getBase44().asServiceRole;
  const page = await service.entities.WebsiteRequest.filter({ rating: { $gte: 1 } }, { sort: "-rated_at", limit: 100 });
  const rated = page.items || [];
  const rows = rated.slice(0, 12).map((row) => ({
    id: row.id,
    rating: Number(row.rating || 0),
    comment: String(row.rating_comment || "").slice(0, 600),
    site_type: row.site_type || "",
    template_name: row.template_name || "",
    name: String(row.customer_name || "عميل").trim().split(" ")[0],
  }));
  const average = rated.length
    ? Math.round((rated.reduce((sum, row) => sum + Number(row.rating || 0), 0) / rated.length) * 10) / 10
    : 0;
  return { average, count: rated.length, rows };
});