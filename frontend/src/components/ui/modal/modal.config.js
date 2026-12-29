import { lazy } from "react";
import { MODAL_TYPES } from "./modal.types";
import ConfirmModal from "./ConfirmModal";

const loadLogin = () => import("../../../modules/auth/pages/Login");
const loadSignup = () => import("../../../modules/auth/pages/Signup");
const loadAddress = () => import("../../../modules/address/components/AddressForm");

export const MODAL_COMPONENTS = {
  [MODAL_TYPES.LOGIN]: lazy(loadLogin),
  [MODAL_TYPES.SIGNUP]: lazy(loadSignup),
  [MODAL_TYPES.ADDRESS]: lazy(loadAddress),
  [MODAL_TYPES.CONFIRM]: ConfirmModal,
};

/** Downloads the login and signup forms early so they open without a wait. */
export const preloadAuthModals = () =>
  Promise.all([loadLogin(), loadSignup()]).catch(() => {});
