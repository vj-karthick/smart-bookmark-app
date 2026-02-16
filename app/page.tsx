"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

export default function Home() {
  const [session, setSession] = useState<any>(null)
  const [bookmarks, setBookmarks] = useState<any[]>([])
  const [title, setTitle] = useState("")
  const [url, setUrl] = useState("")

  // 🔐 Get session
  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
    }

    getSession()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      }
    )

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [])

  // 📡 Realtime + Fetch
  useEffect(() => {
    if (!session) return

    fetchBookmarks()

    const channel = supabase
      .channel("bookmarks-channel")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${session.user.id}`,
        },
        () => {
          fetchBookmarks()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [session])

  // 📥 Fetch bookmarks
  const fetchBookmarks = async () => {
    if (!session) return

    const { data } = await supabase
      .from("bookmarks")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })

    setBookmarks(data || [])
  }

  // ➕ Add bookmark
  const addBookmark = async () => {
    if (!title || !url) return

    const { data } = await supabase
      .from("bookmarks")
      .insert([
        {
          title,
          url,
          user_id: session.user.id,
        },
      ])
      .select()

    // Instant UI update
    if (data) {
      setBookmarks((prev) => [data[0], ...prev])
    }

    setTitle("")
    setUrl("")
  }

  // ❌ Delete bookmark
  const deleteBookmark = async (id: string) => {
    await supabase.from("bookmarks").delete().eq("id", id)

    // Instant UI update
    setBookmarks((prev) => prev.filter((b) => b.id !== id))
  }

  // 🔑 Login
  const signIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    })
  }

  // 🚪 Logout
  const signOut = async () => {
    await supabase.auth.signOut()
  }

  // 🔐 If not logged in
  if (!session) {
    return (
      <div className="flex h-screen items-center justify-center">
        <button
          onClick={signIn}
          className="bg-blue-600 text-white px-6 py-3 rounded"
        >
          Login with Google
        </button>
      </div>
    )
  }

  // 🖥 Main UI
  return (
    <div className="max-w-xl mx-auto mt-10 p-4">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Smart Bookmarks</h1>
        <button onClick={signOut} className="text-red-500">
          Logout
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <input
          className="border p-2 flex-1"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="border p-2 flex-1"
          placeholder="URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button
          onClick={addBookmark}
          className="bg-green-600 text-white px-4 rounded"
        >
          Add
        </button>
      </div>

      <ul className="space-y-3">
        {bookmarks.map((b) => (
          <li
            key={b.id}
            className="border p-3 flex justify-between items-center"
          >
            <a
              href={b.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600"
            >
              {b.title}
            </a>
            <button
              onClick={() => deleteBookmark(b.id)}
              className="text-red-500"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
