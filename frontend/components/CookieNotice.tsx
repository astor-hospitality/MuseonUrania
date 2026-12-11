"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./CookieNotice.module.css";
export default function CookieNotice() {
  const [visible, setVisible] = useState(false);
  // Read browser-only storage after hydration to keep server and client markup aligned.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { try { setVisible(localStorage.getItem("vedal.analytics.notice.v1") !== "seen"); } catch { setVisible(true); } }, []);
  if (!visible) return null;
  return <aside className={styles.notice} aria-label="Использование cookie"><p className={styles.text}>Используем cookie, Яндекс Метрику и Google Analytics, чтобы улучшать сайт. <Link className={styles.link} href="/legal/privacy/">Подробнее</Link></p><div className={styles.buttons}><button type="button" className={styles.accept} onClick={() => { try { localStorage.setItem("vedal.analytics.notice.v1", "seen"); } catch {} setVisible(false); }}>Хорошо</button></div></aside>;
}
