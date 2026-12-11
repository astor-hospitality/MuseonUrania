"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { GOOGLE_CONSENT_KEY, readGoogleConsent, readServerGoogleConsent, subscribe } from "@/lib/consent";

import { usePathname, useSearchParams } from "next/navigation";
import { analyticsUrl, externalReferrer } from "@/lib/analyticsUrl";
const KEY = GOOGLE_CONSENT_KEY;
const TAG = "G-L8GY9BMQ4D";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export default function GoogleConsent() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const previous = useRef<string | null>(null);
  const consent = useSyncExternalStore(subscribe, readGoogleConsent, readServerGoogleConsent);
  useEffect(() => {
    if (consent === "yes") start();
    else if (consent === "no" && document.getElementById("vedal-google-analytics")) window.location.reload();
  }, [consent]);
  useEffect(() => {
    if (consent !== "yes") return;
    const url = analyticsUrl(pathname + (search ? `?${search}` : ""));
    if (previous.current === url) return;
    (window as AnalyticsWindow).gtag?.("event", "page_view", {page_location:url, page_referrer:previous.current ?? externalReferrer(), page_title:document.title});
    previous.current = url;
  }, [consent, pathname, search]);
  return null;
}

function start() {
  if (document.getElementById("vedal-google-analytics")) return;
  try { if (localStorage.getItem(KEY) === "no") return; } catch { return; }
  const w = window as AnalyticsWindow;
  w.dataLayer = w.dataLayer || [];
  // Google tag bootstrap queues the native arguments object.
  // eslint-disable-next-line prefer-rest-params
  w.gtag = w.gtag || function () { w.dataLayer?.push(arguments); };
  w.gtag("set", {send_page_view:false});
  w.gtag("js", new Date());
  w.gtag("config", TAG, {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false});
  const script = document.createElement("script"); script.id = "vedal-google-analytics"; script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + TAG;
  document.head.appendChild(script);
}
