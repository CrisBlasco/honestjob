import { afterEach, describe, expect, it, vi } from "vitest";
import { consoleEmailSender, resendEmailSender, selectEmailSender } from "../src/auth/email";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("selectEmailSender", () => {
  it("sin clave → stub de consola (no llama a la red)", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const sender = selectEmailSender(undefined);
    expect(sender).toBe(consoleEmailSender);
    await sender.sendMagicLink({ to: "a@b.com", link: "https://x/verify?token=t" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("con clave → emisor de Resend (llama a la API)", async () => {
    const fetchSpy = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    await selectEmailSender("re_key").sendMagicLink({ to: "a@b.com", link: "https://x/v?token=t" });
    expect(fetchSpy).toHaveBeenCalledOnce();
    expect(fetchSpy.mock.calls[0]?.[0]).toBe("https://api.resend.com/emails");
  });
});

describe("resendEmailSender", () => {
  function captureBody(status = 200, bodyText = "{}") {
    const fetchSpy = vi.fn().mockResolvedValue(new Response(bodyText, { status }));
    vi.stubGlobal("fetch", fetchSpy);
    return fetchSpy;
  }

  it("POST a Resend con Authorization y el remitente por defecto (dominio de marca)", async () => {
    const fetchSpy = captureBody();
    await resendEmailSender("re_key").sendMagicLink({
      to: "jugadora@example.com",
      link: "https://app/auth/verify?token=abc",
    });
    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit;
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer re_key");
    const body = JSON.parse(String(init.body));
    expect(body.from).toBe("An Honest Job <login@anhonestjob.com>");
    expect(body.to).toBe("jugadora@example.com");
    expect(body.subject).toContain("An Honest Job");
    expect(body.text).toContain("https://app/auth/verify?token=abc");
  });

  it("usa el remitente `from` cuando se le pasa (var EMAIL_FROM)", async () => {
    const fetchSpy = captureBody();
    await resendEmailSender("re_key", "AHJ <no-reply@mi-dominio.com>").sendMagicLink({
      to: "a@b.com",
      link: "https://x/v?token=t",
    });
    const body = JSON.parse(String((fetchSpy.mock.calls[0]?.[1] as RequestInit).body));
    expect(body.from).toBe("AHJ <no-reply@mi-dominio.com>");
  });

  it("lanza con status + cuerpo si Resend responde error (p. ej. dominio no verificado)", async () => {
    captureBody(403, '{"message":"domain not verified"}');
    await expect(
      resendEmailSender("re_key").sendMagicLink({ to: "a@b.com", link: "https://x/v?token=t" }),
    ).rejects.toThrow(/403.*domain not verified/);
  });
});
