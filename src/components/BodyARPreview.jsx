import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Camera, CameraOff, Sparkles } from "lucide-react";
import { publicUrl } from "../lib/deployment";
import { stickerPath } from "../lib/card-catalog";
import { BODY_EFFECTS, bodyEffect, drawBodyEffect } from "../lib/body-effects";
import "./BodyARPreview.css";

let poseScript;
function loadPoseScript() {
  if (window.Pose) return Promise.resolve(window.Pose);
  if (!poseScript) {
    poseScript = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = publicUrl("body-ar-runtime/pose.js");
      script.async = true;
      script.onload = () =>
        window.Pose
          ? resolve(window.Pose)
          : reject(new Error("Body tracker did not load."));
      script.onerror = () =>
        reject(
          new Error(
            "Body tracker files could not load. Check your connection and try again.",
          ),
        );
      document.head.appendChild(script);
    }).catch((error) => {
      poseScript = null;
      throw error;
    });
  }
  return poseScript;
}

export default function BodyARPreview() {
  const [selected, setSelected] = useState(
    () =>
      bodyEffect(
        new URLSearchParams(window.location.hash.slice(1)).get("effect"),
      ).id,
  );
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const video = useRef(null);
  const overlay = useRef(null);
  const session = useRef(null);
  const generation = useRef(0);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const active = status === "starting" || status === "running";

  const stop = useCallback(() => {
    generation.current++;
    const current = session.current;
    session.current = null;
    if (current) {
      cancelAnimationFrame(current.frame);
      current.stream?.getTracks().forEach((track) => track.stop());
      current.pose?.close().catch(() => {});
    }
    if (video.current) {
      video.current.pause();
      video.current.srcObject = null;
    }
    const canvas = overlay.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setStatus("idle");
  }, []);

  useEffect(() => {
    const onHidden = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      stop();
    };
  }, [stop]);

  async function start() {
    if (session.current || status === "starting") return;
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
      setMessage(
        "Camera access needs HTTPS and a browser that supports getUserMedia.",
      );
      setStatus("error");
      return;
    }
    const token = ++generation.current;
    const current = { frame: 0, stream: null, pose: null };
    session.current = current;
    setStatus("starting");
    setMessage("");
    try {
      current.stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      });
      if (token !== generation.current) {
        current.stream.getTracks().forEach((track) => track.stop());
        return;
      }
      const element = video.current;
      element.srcObject = current.stream;
      await element.play();
      const Pose = await loadPoseScript();
      if (token !== generation.current) return;
      const canvas = overlay.current;
      canvas.width = element.videoWidth;
      canvas.height = element.videoHeight;
      const ctx = canvas.getContext("2d");
      current.pose = new Pose({
        locateFile: (file) => publicUrl(`body-ar-runtime/${file}`),
      });
      current.pose.setOptions({
        modelComplexity: 0,
        selfieMode: false,
        smoothLandmarks: true,
        enableSegmentation: false,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.55,
      });
      current.pose.onResults((results) => {
        if (token !== generation.current) return;
        drawBodyEffect(
          ctx,
          results.poseLandmarks,
          selectedRef.current,
          performance.now(),
          canvas.width,
          canvas.height,
        );
      });
      await current.pose.initialize();
      if (token !== generation.current) return;
      setStatus("running");
      const tick = async () => {
        if (token !== generation.current) return;
        try {
          if (element.readyState >= 2)
            await current.pose.send({ image: element });
          if (token === generation.current)
            current.frame = requestAnimationFrame(tick);
        } catch {
          if (token === generation.current) {
            stop();
            setStatus("error");
            setMessage("Tracking stopped unexpectedly. Please try again.");
          }
        }
      };
      current.frame = requestAnimationFrame(tick);
    } catch (error) {
      if (token !== generation.current) return;
      stop();
      setStatus("error");
      setMessage(
        error?.name === "NotAllowedError"
          ? "Camera permission was declined. Allow camera access in your browser, then try again."
          : error?.name === "NotFoundError"
            ? "No camera was found on this device."
            : error?.message ||
              "Camera or body tracking is unavailable on this device.",
      );
    }
  }

  const effect = bodyEffect(selected);
  return (
    <main className="site-section site-inner-page body-ar-page">
      <a className="site-text-link" href="#page=templates">
        <ArrowLeft size={16} /> Back to templates
      </a>
      <div className="body-ar-heading">
        <span className="site-kicker">WONDERLAB / EXPERIMENTAL BODY AR</span>
        <h1>
          Move into a little <em>magic.</em>
        </h1>
        <p>
          Try three original camera effects that follow your shoulders and
          hands. Choose a look, allow camera access and step into the frame.
        </p>
      </div>
      <div className="body-ar-layout">
        <div
          className="body-ar-stage"
          style={{ "--effect-accent": effect.accent }}
        >
          <video
            ref={video}
            autoPlay
            muted
            playsInline
            aria-label="Live camera preview"
            hidden={!active}
          />
          <canvas ref={overlay} aria-hidden="true" hidden={!active} />
          {!active && (
            <div className="body-ar-poster">
              <img src={publicUrl(stickerPath(effect.sticker))} alt="" />
              <span>
                <Sparkles size={16} /> {effect.title} · CONCEPT ART
              </span>
            </div>
          )}
          {active && (
            <div className="body-ar-live">
              {status === "running"
                ? "● LIVE · CAMERA ON"
                : "LOADING BODY TRACKER…"}
            </div>
          )}
        </div>
        <div className="body-ar-controls">
          <span className="site-kicker">CHOOSE AN EFFECT</span>
          <h2>{effect.title}</h2>
          <p>{effect.description}</p>
          <div className="body-ar-choices">
            {BODY_EFFECTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={selected === item.id ? "selected" : ""}
                aria-pressed={selected === item.id}
                onClick={() => {
                  setSelected(item.id);
                  window.location.hash = `page=body-ar&effect=${item.id}`;
                }}
              >
                <span style={{ background: item.accent }} />
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="site-button site-button-dark body-ar-action"
            onClick={active ? stop : start}
            disabled={status === "starting"}
          >
            {active ? <CameraOff size={18} /> : <Camera size={18} />}
            {status === "starting"
              ? "Starting camera…"
              : active
                ? "Stop camera"
                : "Try live effect"}
          </button>
          {message && (
            <p className="body-ar-error" role="alert">
              {message}
            </p>
          )}
          <p className="body-ar-note">
            Camera and pose tracking run in your browser. No camera frames are
            uploaded by this page. This is an experimental live preview, not an
            editable or publishable Studio template. Works best with one person,
            good lighting and a secure HTTPS connection.
          </p>
        </div>
      </div>
    </main>
  );
}
