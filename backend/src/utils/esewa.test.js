import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { afterEach, test } from "node:test";
import ApiError from "./apiError.js";
import {
  ESEWA_PRODUCT_CODE,
  getEsewaStatus,
  signEsewaFields,
  verifyEsewaReturn,
} from "./esewa.js";

const transactionUuid = "test-order-123";
const totalAmount = 1100;

const signedResponse = (overrides = {}) => {
  const data = {
    transaction_code: "TEST-REF",
    status: "COMPLETE",
    total_amount: "1,100.0",
    transaction_uuid: transactionUuid,
    product_code: ESEWA_PRODUCT_CODE,
    signed_field_names:
      "transaction_code,status,total_amount,transaction_uuid,product_code,signed_field_names",
    ...overrides,
  };
  const message = data.signed_field_names
    .split(",")
    .map((field) => `${field}=${data[field]}`)
    .join(",");
  data.signature = createHmac("sha256", process.env.ESEWA_SECRET_KEY)
    .update(message)
    .digest("base64");
  return Buffer.from(JSON.stringify(data)).toString("base64");
};

afterEach(() => {
  delete process.env.ESEWA_SECRET_KEY;
});

test("signs payment form fields on the server", () => {
  process.env.ESEWA_SECRET_KEY = "test-secret";
  const expected = createHmac("sha256", "test-secret")
    .update(`total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${ESEWA_PRODUCT_CODE}`)
    .digest("base64");

  assert.equal(signEsewaFields(totalAmount, transactionUuid), expected);
});

test("verifies signed provider returns including formatted amounts", () => {
  process.env.ESEWA_SECRET_KEY = "test-secret";

  const response = verifyEsewaReturn(signedResponse(), {
    transactionUuid,
    totalAmount,
  });

  assert.equal(response.status, "COMPLETE");
});

test("rejects altered provider returns", () => {
  process.env.ESEWA_SECRET_KEY = "test-secret";
  const encoded = signedResponse();
  const tampered = JSON.parse(Buffer.from(encoded, "base64").toString());
  tampered.total_amount = "100.0";

  assert.throws(
    () => verifyEsewaReturn(Buffer.from(JSON.stringify(tampered)).toString("base64"), {
      transactionUuid,
      totalAmount,
    }),
    (error) => error instanceof ApiError && error.statusCode === 400,
  );
});

test("rejects provider returns for a different order", () => {
  process.env.ESEWA_SECRET_KEY = "test-secret";

  assert.throws(
    () => verifyEsewaReturn(signedResponse(), {
      transactionUuid: "another-order",
      totalAmount,
    }),
    (error) => error instanceof ApiError && error.statusCode === 400,
  );
});

test("rejects malformed return data", () => {
  process.env.ESEWA_SECRET_KEY = "test-secret";

  assert.throws(
    () => verifyEsewaReturn(Buffer.from("null").toString("base64"), {
      transactionUuid,
      totalAmount,
    }),
    (error) => error instanceof ApiError && error.statusCode === 400,
  );
});

test("checks status using the server-side order values", async () => {
  const originalFetch = globalThis.fetch;
  let requestedUrl;
  globalThis.fetch = async (url) => {
    requestedUrl = new URL(url);
    return {
      ok: true,
      json: async () => ({
        product_code: ESEWA_PRODUCT_CODE,
        transaction_uuid: transactionUuid,
        total_amount: "1,100.0",
        status: "COMPLETE",
        ref_id: "TEST-REF",
      }),
    };
  };

  try {
    const status = await getEsewaStatus({ transactionUuid, totalAmount });
    assert.equal(status.status, "COMPLETE");
    assert.equal(requestedUrl.searchParams.get("transaction_uuid"), transactionUuid);
    assert.equal(requestedUrl.searchParams.get("total_amount"), String(totalAmount));
    assert.equal(requestedUrl.searchParams.get("product_code"), ESEWA_PRODUCT_CODE);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("rejects a provider status that does not match the order", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      product_code: ESEWA_PRODUCT_CODE,
      transaction_uuid: "different-order",
      total_amount: totalAmount,
      status: "COMPLETE",
    }),
  });

  try {
    await assert.rejects(
      getEsewaStatus({ transactionUuid, totalAmount }),
      (error) => error instanceof ApiError && error.statusCode === 400,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
