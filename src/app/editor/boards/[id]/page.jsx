"use client";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/app/lib/supabaseClient";
import { Tldraw, getSnapshot, loadSnapshot } from "@tldraw/tldraw";
import "@tldraw/tldraw/tldraw.css";
import { SyncLoader } from "react-spinners";
import Head from "next/head";
import './../../../globals.css';

export default function WhiteboardEditorPage() {
  const params = useParams();
  const boardId = params?.id;
  const editorRef = useRef(null);
  const [darkMode, setDarkMode] = useState(false);
  const [boardData, setBoardData] = useState(null);
  const [title, setTitle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saveStatus, setSaveStatus] = useState("idle");
  const [titleSaveStatus, setTitleSaveStatus] = useState("idle");
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [color, setColor] = useState('');

  const [isOwner, setIsOwner] = useState(false);

  const [isPublic, setIsPublic] = useState(false);

  const [allowedToView, setAllowedToView] = useState(false);

  const [editPerm, setEditPerm] = useState(false);

  const [editorReadOnly, setEditorReadOnly] = useState(true);


  useEffect(() => {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    const updateColor = (e) => {
      if (e.matches) {
        setDarkMode(true);
      } else {
        setDarkMode(false);
      }
    };
    updateColor(prefersDark);
    prefersDark.addEventListener('change', updateColor);
    return () => prefersDark.removeEventListener('change', updateColor);
  }, []);


  useEffect(() => {
    // Detect system dark mode
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    const updateColor = (e) => {
      if (e.matches) {
        setColor('#B3D9FF');
      } else {
        setColor('#1979E6');
      }
    };

    updateColor(prefersDark);

    prefersDark.addEventListener('change', updateColor);

    return () => prefersDark.removeEventListener('change', updateColor);
  }, []);


  const goToHome = () => {
    window.location.href = '/dashboard';
  }
  useEffect(() => {
    const fetchBoard = async () => {
      const { data, error } = await supabase
        .from("boards")
        .select("data, title, edit, public, created_by")
        .eq("id", boardId)
        .single();

      const { data: { user } } = await supabase.auth.getUser();

      if (error || !data) {
        console.error("Board not found:", error);
        setNotFound(true);
      } else {
        setBoardData(data.data);

    if (data.created_by == user?.id) {
      setTitle(data.title);
      setIsPublic(data.public);
      setEditorReadOnly(false);
      setIsOwner(true);
      setAllowedToView(true);
    }
    else if (data.public) {
      setTitle(data.title);
      setIsPublic(data.public);
      setEditorReadOnly(!data.edit);
      setIsOwner(false);
      setAllowedToView(true);
    }
    else {
      setTitle("Permission Denied");
      setIsPublic(false);
      setEditorReadOnly(true);
      setIsOwner(false);
      setAllowedToView(false);
    }
      }
      setLoading(false);
    };

    if (boardId) fetchBoard();
  }, [boardId]);

  const checkPermission = async (data) => {

    console.log("Checking permissions for board data:", data);
    const { data: { user } } = await supabase.auth.getUser();
    if (data.created_by == user?.id) {
      setTitle(data.title);
      setIsPublic(data.public);
      setEditorReadOnly(false);
      setIsOwner(true);
      setAllowedToView(true);
    }
    else if (data.public) {
      setTitle(data.title);
      setIsPublic(data.public);
      setEditorReadOnly(!data.edit);
      setIsOwner(false);
      setAllowedToView(true);
    }
    else {
      setTitle("Permission Denied");
      setIsPublic(false);
      setEditorReadOnly(true);
      setIsOwner(false);
      setAllowedToView(false);
    }

    console.log("Permissions set: ", {
      isOwner,
      isPublic,
      allowedToView,
      editorReadOnly
    });
  };

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateInstanceState({ isReadonly: editorReadOnly });
    }
  }, [editorReadOnly]);

  // to track if we're currently saving to avoid applying our own changes
  const isSavingRef = useRef(false);

  // realtime subscription for board changes
  useEffect(() => {
    if (!boardId) return;

    const channel = supabase
      .channel('board-changes-' + boardId)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'boards', filter: `id=eq.${boardId}` },
        (payload) => {

          if (isSavingRef.current) {
            isSavingRef.current = false;
            return;
          }

          if (payload.new?.data && editorRef.current) {
            try {
              loadSnapshot(editorRef.current.store, payload.new.data);
            } catch (e) {
              console.error('Failed to load snapshot:', e);
            }
          }
          if (payload.new?.title) {
            setTitle(payload.new.title);
          }
          checkPermission(payload.new);
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [boardId]);

  const handleMount = (editor) => {
    editorRef.current = editor;
    editor.updateInstanceState({ isReadonly: editorReadOnly })
  };

  const handleManualSave = async () => {
    if (!editorRef.current) return;
    setSaveStatus("saving");
    isSavingRef.current = true;
    const content = getSnapshot(editorRef.current.store);
    const { error } = await supabase
      .from("boards")
      .update({ data: content, updated_at: new Date().toISOString() })
      .eq("id", boardId);

    if (error) {
      console.error("Save failed:", error);
      isSavingRef.current = false;
      setSaveStatus("idle");
      return;
    }

    setSaveStatus("saved");
    setTimeout(() => setSaveStatus("idle"), 2000);
  };

  useEffect(() => {
    if (title) {
      document.title = title + " | Collaboard";
    }
  }, [title])

  const handleTitleBlur = async () => {
    if (!title || !title.trim()) return;
    setTitleSaveStatus("saving");
    const { error } = await supabase.from("boards").update({ title }).eq("id", boardId);
    if (!error) {
      setTitleSaveStatus("saved");
      setTimeout(() => setTitleSaveStatus("idle"), 2000);
    } else {
      console.error("Title save failed:", error);
      setTitleSaveStatus("idle");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    } catch (e) {
      console.error("Failed to copy link:", e);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isMac = navigator.platform.toUpperCase().includes("MAC");
      if ((isMac && e.metaKey && e.key === "s") || (!isMac && e.ctrlKey && e.key === "s")) {
        e.preventDefault();
        handleManualSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [boardId]);

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <SyncLoader color={color} className="text-foreground mt-4" />
      </div>
    </div>
  );
  if (notFound) return <div className="p-4">404 - Board Not Found</div>;

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <Head>
        <title>{title + " | Collaboard" || "Untitled File - Collaboard"}</title>
      </Head>


      {/* notallowedtoview */}

      {
        (isOwner || isPublic) ?
          <>
            <Tldraw
              persistenceKey={boardId}
              snapshot={boardData}
              onMount={handleMount}
              inferDarkMode={darkMode} />


            <button onClick={goToHome} className="fixed top-15 left-4 z-50 bg-white/10 text-white border border-white/20 px-3 py-1 rounded-lg backdrop-blur-md hover:bg-white/20">
              Go back to Dashboard
            </button>

            {/* Floating Save Button */}
            <button
              onClick={handleManualSave}
              className="fixed bottom-14 right-2 px-4 py-2 bg-blue-600 text-white rounded-md shadow-md z-50 hover:bg-blue-700 transition"
            >
              {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved" : "Save"}
            </button>

            {/* Floating Title & Share */}
            <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3">
              <input
                value={title || "Untitled"}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleTitleBlur}
                className="px-4 py-2 rounded-lg shadow-md text-lg text-center border outline-none transition duration-200
            bg-white/10 text-white border-white/20 backdrop-blur-md"
              />
              <button
                onClick={() => setShowSharePopup(true)}
                className="text-white bg-white/10 border-white/20 border px-3 py-1 rounded-lg backdrop-blur-md hover:bg-white/20"
              >
                Share
              </button>
              {titleSaveStatus === "saving" && <span className="text-sm text-gray-400">Saving...</span>}
              {titleSaveStatus === "saved" && <span className="text-sm text-green-400">Saved</span>}
            </div>

            {/* Share Popup */}
            {showSharePopup && (
              <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-white/10 text-white border border-white/20 px-6 py-4 rounded-xl backdrop-blur-lg shadow-lg">
                <h2 className="text-lg font-semibold mb-2">Share Board</h2>


                {
                  isOwner ? (
                    <>
                      <p className="mb-3">Let anyone with the link view this board?</p>
                      <div className="flex items-center mb-4">
                        <label className="mr-3 flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name="access"
                            value="public"
                            checked={isPublic}
                            onChange={async () => {
                              setIsPublic(true);
                              const { error } = await supabase
                                .from("boards")
                                .update({ public: true })
                                .eq("id", boardId);
                              if (error) {
                                console.error("Failed to update access:", error);
                              }
                            }}
                            className="mr-2"
                          />
                          Public (anyone with the link can view)
                        </label>

                        {isPublic && (
                          <>
                            <label className="ml-4 flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!editPerm}
                                onChange={async () => {
                                  setEditPerm(!editPerm);
                                  const { error } = await supabase
                                    .from("boards")
                                    .update({ edit: editPerm })
                                    .eq("id", boardId);
                                  if (error) {
                                    console.error("Failed to update edit permission:", error);
                                  }
                                }}
                                className="mr-2"
                              />
                              Allow others to edit
                            </label>
                          </>
                        )}
                      </div>
                      <div className="flex items-center">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            name="access"
                            value="private"
                            checked={!isPublic}
                            onChange={async () => {
                              setIsPublic(false);
                              const { error } = await supabase
                                .from("boards")
                                .update({ public: false, edit: false })
                                .eq("id", boardId);
                              if (error) {
                                console.error("Failed to update access:", error);
                              }
                            }}
                            className="mr-2"
                          />
                          Private (only you can access)
                        </label>
                      </div>
                      <br />
                    </>
                  ) : (
                    <p className="mb-3">Only the owner can change sharing settings.</p>
                  )
                }

                <div className="flex justify-between items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={window.location.href}
                    className="flex-1 px-3 py-1 rounded bg-white/10 border border-white/20 text-white outline-none"
                  />
                  <button
                    onClick={handleCopyLink}
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-white"
                  >
                    Copy
                  </button>
                </div>
                <button
                  onClick={() => setShowSharePopup(false)}
                  className="mt-3 text-sm text-gray-300 underline hover:text-white"
                >
                  Close
                </button>
              </div>
            )}

          </>
          :
          (
            <div className="fixed top-0 left-0 w-full bg-red-600 text-white text-center py-2 z-50">
              This board is private. You do not have permission to view it.
            </div>
          )
      }

    </div>
  );
}
