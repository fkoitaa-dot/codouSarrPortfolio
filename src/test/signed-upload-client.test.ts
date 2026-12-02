import { afterEach, describe, expect, it, vi } from "vitest";

import { uploadWithSignedUrl } from "../../app/_lib/supabase/signed-upload.client";

const requests: FakeXMLHttpRequest[] = [];

class FakeXMLHttpRequest {
  readonly uploadListeners = new Map<string, EventListenerOrEventListenerObject>();
  readonly listeners = new Map<string, EventListenerOrEventListenerObject>();
  readonly headers = new Map<string, string>();
  readonly upload = {
    addEventListener: (type: string, listener: EventListenerOrEventListenerObject) => {
      this.uploadListeners.set(type, listener);
    },
  };
  method = "";
  url = "";
  status = 201;
  timeout = 0;
  body: XMLHttpRequestBodyInit | null = null;

  constructor() {
    requests.push(this);
  }

  open(method: string, url: string) {
    this.method = method;
    this.url = url;
  }

  setRequestHeader(name: string, value: string) {
    this.headers.set(name, value);
  }

  addEventListener(type: string, listener: EventListenerOrEventListenerObject) {
    this.listeners.set(type, listener);
  }

  send(body: XMLHttpRequestBodyInit | null) {
    this.body = body;
    this.dispatch(
      this.uploadListeners,
      "progress",
      new ProgressEvent("progress", {
        lengthComputable: true,
        loaded: 5,
        total: 10,
      }),
    );
    this.dispatch(this.listeners, "load", new Event("load"));
  }

  private dispatch(
    listeners: Map<string, EventListenerOrEventListenerObject>,
    type: string,
    event: Event,
  ) {
    const listener = listeners.get(type);
    if (typeof listener === "function") listener(event);
    else listener?.handleEvent(event);
  }
}

describe("Supabase signed upload client", () => {
  afterEach(() => {
    requests.length = 0;
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("uploads directly to the configured Storage endpoint with a signed token", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://coco-test.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubGlobal("XMLHttpRequest", FakeXMLHttpRequest);
    const onProgress = vi.fn();
    const file = new File(["%PDF-test"], "lesson.pdf", { type: "application/pdf" });

    await uploadWithSignedUrl({
      bucket: "coco-learning-resources",
      path: "resources/lesson/unique.pdf",
      token: "temporary-token",
      file,
      contentType: "application/pdf",
      onProgress,
    });

    const request = requests[0];
    if (!request) throw new Error("The XHR request was not created.");
    expect(request.method).toBe("PUT");
    expect(request.url).toBe(
      "https://coco-test.supabase.co/storage/v1/object/upload/sign/coco-learning-resources/resources/lesson/unique.pdf?token=temporary-token",
    );
    expect(request.headers.get("apikey")).toBe("sb_publishable_test");
    expect(request.headers.get("Authorization")).toBeUndefined();
    expect(request.body).toBe(file);
    expect(onProgress).toHaveBeenNthCalledWith(1, 50);
    expect(onProgress).toHaveBeenLastCalledWith(100);
  });

  it("reports a rejected signed upload instead of treating it as successful", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://coco-test.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    class ForbiddenXMLHttpRequest extends FakeXMLHttpRequest {
      constructor() {
        super();
        this.status = 403;
      }
    }
    vi.stubGlobal("XMLHttpRequest", ForbiddenXMLHttpRequest);

    await expect(
      uploadWithSignedUrl({
        bucket: "coco-learning-resources",
        path: "resources/lesson/unique.pdf",
        token: "expired-token",
        file: new File(["%PDF-test"], "lesson.pdf", { type: "application/pdf" }),
        contentType: "application/pdf",
      }),
    ).rejects.toThrow("Téléversement refusé");
  });
});
