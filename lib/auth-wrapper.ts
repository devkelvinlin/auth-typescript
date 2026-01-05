import { auth } from "@/actions/auth-actions";
import { SignupState } from "@/actions/auth-actions";

export function authWrapper(mode: "login" | "signup") {
  return async (prevState: SignupState, formData: FormData) => {
    return auth(mode, prevState, formData);
  };
}
