// Interface languages. Bangla and English are in the app's main file, since
// almost every visitor uses one of them (and English is the fallback).
// Hindi and Urdu are downloaded only when someone picks them
// (LocaleContext), so other visitors don't download their texts.
import bn from "./bn";
import en from "./en";

export const messages = { bn, en };

export const loadMessages = {
  hi: () => import("./hi"),
  ur: () => import("./ur"),
};
