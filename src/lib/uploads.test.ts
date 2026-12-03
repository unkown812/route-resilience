import test from "node:test";
import assert from "node:assert/strict";
import { ALLOWED_IMAGE_EXTENSIONS, MAX_UPLOAD_BYTES, validateImageFile } from "./uploads.ts";

test("accepts every documented image extension", () => {
  for (const extension of ALLOWED_IMAGE_EXTENSIONS) {
    assert.equal(validateImageFile({ name: `patch${extension}`, size: 1024 }), null);
  }
});

test("rejects unsupported file types", () => {
  const error = validateImageFile({ name: "notes.pdf", size: 1024 });
  assert.match(error ?? "", /Unsupported file type/);
});

test("rejects empty files", () => {
  const error = validateImageFile({ name: "patch.png", size: 0 });
  assert.match(error ?? "", /empty/);
});

test("rejects files above the 50 MB limit", () => {
  const error = validateImageFile({ name: "patch.png", size: MAX_UPLOAD_BYTES + 1 });
  assert.match(error ?? "", /50 MB/);
});
