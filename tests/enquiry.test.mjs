import assert from "node:assert/strict";
import { test } from "node:test";
import { enquiryCartReducer, MAX_ENQUIRY_PRODUCTS, MAX_ENQUIRY_QUANTITY } from "../lib/enquiry-cart.ts";
import { enquiryCreateSchema } from "../validations/enquiry.schema.ts";

const product = { id: "00000000-0000-4000-8000-000000000001", name: "Meter", slug: "meter", sku: "M-1", categoryName: "Instruments", productTypeName: "Meters", bannerImage: null };

test("enquiry selection merges products, edits quantities, removes items and clears after submission", () => {
  const original = enquiryCartReducer([], { type: "add", product });
  const increased = enquiryCartReducer(original, { type: "add", product });
  assert.equal(original[0].quantity, 1);
  assert.equal(increased.length, 1);
  assert.equal(increased[0].quantity, 2);
  const multiple = enquiryCartReducer(increased, { type: "add", product: { ...product, id: "00000000-0000-4000-8000-000000000002" } });
  assert.equal(multiple.length, 2);
  assert.equal(enquiryCartReducer(multiple, { type: "quantity", productId: product.id, quantity: 7 })[0].quantity, 7);
  const removed = enquiryCartReducer(multiple, { type: "remove", productId: product.id });
  assert.equal(removed.length, 1);
  assert.notEqual(removed[0].product.id, product.id);
  assert.deepEqual(enquiryCartReducer(multiple, { type: "clear" }), []);
});

test("selection enforces product and quantity limits without accepting invalid edits", () => {
  const full = Array.from({ length: MAX_ENQUIRY_PRODUCTS }, (_, index) => ({ product: { ...product, id: String(index) }, quantity: 1 }));
  assert.equal(enquiryCartReducer(full, { type: "add", product }).length, MAX_ENQUIRY_PRODUCTS);
  assert.equal(enquiryCartReducer(full, { type: "add", product: full[0].product })[0].quantity, 2);
  for (const quantity of [0, -1, 1.5, NaN, Infinity, MAX_ENQUIRY_QUANTITY + 1]) {
    assert.deepEqual(enquiryCartReducer(full, { type: "quantity", productId: "0", quantity }), full);
  }
  const max = [{ product, quantity: MAX_ENQUIRY_QUANTITY }];
  assert.equal(enquiryCartReducer(max, { type: "add", product })[0].quantity, MAX_ENQUIRY_QUANTITY);
});

test("a completed enquiry removes submitted quantities while retaining products added during the request", () => {
  const other = { ...product, id: "00000000-0000-4000-8000-000000000002" };
  const current = [{ product, quantity: 5 }, { product: other, quantity: 1 }];
  const remaining = enquiryCartReducer(current, { type: "submitted", items: [{ productId: product.id, quantity: 2 }] });
  assert.equal(remaining[0].quantity, 3);
  assert.equal(remaining[1].product.id, other.id);
  assert.deepEqual(enquiryCartReducer(current, { type: "submitted", items: [{ productId: product.id, quantity: 5 }, { productId: other.id, quantity: 1 }] }), []);
});

test("checkout requires valid products and details and cannot override the customer or status", () => {
  const input = { requestId: "00000000-0000-4000-8000-000000000003", subject: " Pricing ", message: " Need two meters ", phone: "+91 12345 67890", items: [{ productId: product.id, quantity: 2 }] };
  assert.equal(enquiryCreateSchema.parse(input).subject, "Pricing");
  for (const change of [{ items: [] }, { subject: "  " }, { message: "" }, { items: [...input.items, ...input.items] }, { userId: product.id }, { status: "resolved" }, { items: [{ productId: product.id, quantity: 0 }] }, { items: [{ productId: "bad", quantity: 1 }] }]) {
    assert.equal(enquiryCreateSchema.safeParse({ ...input, ...change }).success, false);
  }
});
