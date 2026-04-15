"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import supabase from "../../lib/supabaseClient";
import type { Session } from "@supabase/supabase-js";
import styles from "../page.module.css";

interface Message {
  id: number;
  content: string;
  inserted_at: string;
  user_email: string | null;
}

interface DashboardClientProps {
  session: Session | null;
}

function buildChartData(messages: Message[]) {
  const buckets = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    return {
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      count: 0,
      dateKey: date.toISOString().slice(0, 10),
    };
  });

  messages.forEach((message) => {
    const created = new Date(message.inserted_at).toISOString().slice(0, 10);
    const bucket = buckets.find((item) => item.dateKey === created);
    if (bucket) bucket.count += 1;
  });

  return buckets;
}

export default function DashboardClient({ session }: DashboardClientProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState("Loading the dashboard feed...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMessages = async () => {
      const { data, error } = await supabase
        .from("m3ta_messages")
        .select("id, content, inserted_at, user_email")
        .order("inserted_at", { ascending: false })
        .limit(24);

      if (error) {
        setStatus("Unable to load recent messages. Check your Supabase schema.");
        setMessages([]);
      } else {
        setMessages((data as Message[]) || []);
        setStatus("Dashboard ready.");
      }
      setLoading(false);
    };

    loadMessages();
  }, []);

  const topUsers = useMemo(() => {
    const counts = messages.reduce<Record<string, number>>((acc, item) => {
      const user = item.user_email ?? "Anonymous";
      acc[user] = (acc[user] ?? 0) + 1;
      return acc;
    }, {});

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [messages]);

  const chartData = useMemo(() => buildChartData(messages), [messages]);
  const maxCount = Math.max(...chartData.map((item) => item.count), 1);

  const signOut = async () => {
    await supabase.auth.signOut();
    setStatus("Signed out.");
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.hero}>
          <div>
            <span className={styles.badge}>DASHBOARD</span>
            <h1>Private Supabase dashboard for M3TA Empire.</h1>
            <p>
              Monitor live message activity, review top contributors, and stay in control of
              your authenticated session.
            </p>
            <div className={styles.stats}>
              <div>
                <strong>Messages</strong>
                <p>{messages.length} recent entries</p>
              </div>
              <div>
                <strong>Session</strong>
                <p>{session?.user?.email ?? "Not signed in"}</p>
              </div>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2>Dashboard controls</h2>
              <p>Use this route to verify auth and Supabase access.</p>
            </div>
            {session?.user ? (
              <div className={styles.sessionPanel}>
                <p>Logged in as</p>
                <strong>{session.user.email}</strong>
                <button type="button" onClick={signOut} className={styles.buttonOutline}>
                  Sign out
                </button>
              </div>
            ) : (
              <div className={styles.sessionPanel}>
                <p>No active session detected.</p>
                <Link href="/" className={styles.buttonPrimary}>
                  Return to home
                </Link>
              </div>
            )}
            <p className={styles.status}>{status}</p>
          </div>
        </section>

        <section className={styles.feedSection}>
          <div className={styles.chartPanel}>
            <div className={styles.chartHeader}>
              <div>
                <p>Messages in the last 7 days</p>
                <strong>{messages.length} total</strong>
              </div>
              <div className={styles.topUsers}>
                <span>Top contributors</span>
                <div className={styles.topUserList}>
                  {topUsers.map(([name, count]) => (
                    <div key={name} className={styles.topUserItem}>
                      <span className={styles.topUserName}>{name}</span>
                      <span className={styles.topUserCount}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.chartGrid}>
              {chartData.map((bar) => (
                <div key={bar.label} className={styles.chartBarWrapper}>
                  <div
                    className={styles.chartBar}
                    style={{ height: `${Math.max((bar.count / maxCount) * 120, 16)}px` }}
                  />
                  <span>{bar.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.feedList}>
            {messages.length ? (
              messages.map((item) => (
                <article key={item.id} className={styles.feedCard}>
                  <p>{item.content}</p>
                  <small>
                    {item.user_email ?? "Anonymous"} • {new Date(item.inserted_at).toLocaleString()}
                  </small>
                </article>
              ))
            ) : (
              <div className={styles.emptyState}>
                <p>No recent messages found. Post one from the home page to populate the feed.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
