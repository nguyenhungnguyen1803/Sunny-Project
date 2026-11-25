/** Business-rule error whose message is safe to show to the user. */
export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AppError";
  }
}

export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string };

/**
 * Wrap a Server Function body: AppError / AuthError messages reach the user,
 * anything else is logged and replaced by a generic message.
 */
export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (err) {
    if (err instanceof Error && (err.name === "AppError" || err.name === "AuthError")) {
      return { ok: false, error: err.message };
    }
    // redirect() / notFound() must keep propagating.
    if (err instanceof Error && "digest" in err) throw err;
    console.error(err);
    return { ok: false, error: "Đã có lỗi xảy ra, vui lòng thử lại." };
  }
}
