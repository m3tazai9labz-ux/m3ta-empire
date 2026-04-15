"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import supabase from "../lib/supabaseClient";
import type { Session } from "@supabase/supabase-js";
import styles from "./page.module.css";

interface Message {
  id: number;
  content: string;
  inserted_at: string;
  user_email: string | null;
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState("Ready to launch.");

  useEffect(() => {
    const initialize = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      await loadMessages();
    };

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from("m3ta_messages")
      .select("id, content, inserted_at, user_email")
      .order("inserted_at", { ascending: false })
      .limit(6);

    if (error) {
      setStatus("Supabase is connected, but the message table is not configured yet.");
      return;
    }

    setMessages((data as Message[]) || []);
  };

  const signIn = async () => {
    if (!email.trim()) {
      setStatus("Enter a valid email to receive the magic link.");
      return;
    }

    setStatus("Sending magic link...");
    const { error } = await supabase.auth.signInWithOtp({ email });

    if (error) {
      setStatus(error.message);
      return;
    }

    setStatus(`Magic link sent to ${email}. Check your inbox.`);
    setEmail("");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setStatus("Signed out. Refresh to sign in again.");
  };

  const postMessage = async () => {
    if (!message.trim()) {
      setStatus("Type a message before posting.");
      return;
    }

    if (!session?.user) {
      setStatus("Sign in first to post a message.");
      return;
    }

    setStatus("Publishing message...");
    const { error } = await supabase.from("m3ta_messages").insert([
      {
        content: message.trim(),
        user_email: session.user.email,
      },
    ]);

    if (error) {
      setStatus("Unable to post the message. Ensure the `m3ta_messages` table exists.");
      return;
    }

    setMessage("");
    await loadMessages();
    setStatus("Message posted to the empire feed.");
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.hero}>
          <div>
            <span className={styles.badge}>M3TA EMPIRE</span>
            <h1>Launch smarter with a Supabase-powered Next.js starter.</h1>
            <p>
              Fast-reacting landing page, passwordless auth, and a live message feed demo
              built for your `m3ta-empire` project.
            </p>
            <div className={styles.stats}>
              <div>
                <strong>Auth</strong>
                <p>Magic link sign-in</p>
              </div>
              <div>
                <strong>Data</strong>
                <p>Supabase table demo</p>
              </div>
            </div>
            <div className={styles.stats}>
              <Link href="/dashboard" className={styles.buttonOutline}>
                Open dashboard
              </Link>
            </div>
          </div>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2>Supabase quick start</h2>
              <p>Enter your email and join the empire feed.</p>
            </div>

            {session?.user ? (
              <div className={styles.sessionPanel}>
                <p>Signed in as</p>
                <strong>{session.user.email}</strong>
                <button type="button" onClick={signOut} className={styles.buttonOutline}>
                  Sign out
                </button>
              </div>
            ) : (
              <div className={styles.formGroup}>
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  type="email"
                  className={styles.fieldControl}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@empire.ai"
                />
                <button type="button" onClick={signIn} className={styles.buttonPrimary}>
                  Send magic link
                </button>
              </div>
            )}

            <div className={styles.formGroup}> 
              <label htmlFor="message">Empire message</label>
              <textarea
                id="message"
                rows={4}
                className={styles.fieldArea}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Share a launch note, idea, or affirmation."
              />
              <button type="button" onClick={postMessage} className={styles.buttonSecondary}>
                Post to feed
              </button>
            </div>

            <p className={styles.status}>{status}</p>
          </div>
        </section>

        <section className={styles.feedSection}>
          <h2>Empire feed</h2>
          <p>Recent messages from Supabase. Create a `m3ta_messages` table in Supabase to store them.</p>
          <div className={styles.feedList}>
            {messages.length > 0 ? (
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
                <p>No feed entries yet. Sign in and post the first message.</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
