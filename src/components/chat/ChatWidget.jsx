import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, RotateCcw, ShieldCheck, Lock } from "lucide-react";
import ChatBubble from "./ChatBubble";
import QuickReplies from "./QuickReplies";
import TypingIndicator from "./TypingIndicator";
import { useChatState } from "./useChatState";

/**
 * ChatWidget — floating bubble that expands into a full chat panel.
 * Self-contained, mounted globally in App.jsx.
 */
const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [otpEmailInput, setOtpEmailInput] = useState("");
  const [otpCodeInput, setOtpCodeInput] = useState("");
  const [hasInteracted, setHasInteracted] = useState(false);
  const inputRef = useRef(null);

  const {
    messages,
    quickReplies,
    isTyping,
    isSending,
    isLocked,
    requiresVerification,
    verificationStep,
    setVerificationStep,
    verificationEmail,
    verificationError,
    setVerificationError,
    isVerifying,
    requestVerificationCode,
    submitVerificationCode,
    sendMessage,
    handleQuickReply,
    resetChat,
    messagesEndRef,
  } = useChatState();

  useEffect(() => {
    if (isOpen && inputRef.current && !isLocked && !requiresVerification) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, isLocked, requiresVerification]);

  useEffect(() => {
    if (hasInteracted) return;
    const timer = setTimeout(() => {
      const bubble = document.getElementById("chat-bubble-btn");
      if (bubble) bubble.classList.add("chat-bubble-attention");
    }, 5000);
    return () => clearTimeout(timer);
  }, [hasInteracted]);

  const handleOpen = () => {
    setIsOpen(true);
    setHasInteracted(true);
    const bubble = document.getElementById("chat-bubble-btn");
    if (bubble) bubble.classList.remove("chat-bubble-attention");
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim() || isSending || isLocked || requiresVerification) return;
    sendMessage(inputValue);
    setInputValue("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleRequestOtp = (e) => {
    e.preventDefault();
    requestVerificationCode(otpEmailInput);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    submitVerificationCode(otpCodeInput);
  };

  return (
    <>
      {!isOpen && (
        <button
          id="chat-bubble-btn"
          className="chat-bubble-trigger"
          onClick={handleOpen}
          aria-label="Open chat"
        >
          <MessageCircle size={24} strokeWidth={2} />
          <span className="chat-bubble-ping" />
        </button>
      )}

      {isOpen && (
        <div className="chat-panel" id="chat-panel">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar">
                <span>M</span>
                <span className="chat-avatar-status" />
              </div>
              <div>
                <h3 className="chat-header-name">Mithila</h3>
                <p className="chat-header-status">
                  PeerBros · Project Intake
                </p>
              </div>
            </div>
            <div className="chat-header-actions">
              {!isLocked && !requiresVerification && (
                <button
                  className="chat-header-btn"
                  onClick={resetChat}
                  aria-label="Reset conversation"
                  title="Start over"
                >
                  <RotateCcw size={16} />
                </button>
              )}
              <button
                className="chat-header-btn"
                onClick={handleClose}
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="chat-messages" id="chat-messages" data-lenis-prevent="true">
            {messages.map((msg, i) => (
              <ChatBubble key={i} role={msg.role} content={msg.content} isSuccess={msg.isSuccess} />
            ))}

            {isTyping && <TypingIndicator />}

            {!isTyping && !isLocked && !requiresVerification && quickReplies.length > 0 && (
              <QuickReplies
                replies={quickReplies}
                onSelect={handleQuickReply}
                disabled={isSending}
              />
            )}

            <div ref={messagesEndRef} />
          </div>

          {isLocked ? (
            <div className="chat-guard-banner" id="chat-locked-banner">
              <Lock size={16} className="chat-guard-icon" />
              <div>
                <p className="chat-guard-title">Chat Closed</p>
                <p className="chat-guard-subtitle">
                  Project inquiries only. Reach us at{" "}
                  <a href="mailto:sayem@peerbros.com" className="chat-guard-link">
                    sayem@peerbros.com
                  </a>
                  .
                </p>
              </div>
            </div>
          ) : requiresVerification ? (
            <div className="chat-verify-box" id="chat-verify-box">
              <div className="chat-verify-header">
                <ShieldCheck size={16} className="chat-guard-icon" />
                <span>Verify your email to continue</span>
              </div>

              {verificationStep === "email" ? (
                <form onSubmit={handleRequestOtp} className="chat-verify-form">
                  <input
                    type="email"
                    className="chat-verify-input"
                    placeholder="you@company.com"
                    value={otpEmailInput}
                    onChange={(e) => setOtpEmailInput(e.target.value)}
                    disabled={isVerifying}
                    required
                  />
                  <button
                    type="submit"
                    className="chat-verify-btn"
                    disabled={isVerifying || !otpEmailInput.trim()}
                  >
                    {isVerifying ? "Sending..." : "Send Code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="chat-verify-form">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className="chat-verify-input chat-verify-code"
                    placeholder="6-digit code"
                    value={otpCodeInput}
                    onChange={(e) => setOtpCodeInput(e.target.value)}
                    disabled={isVerifying}
                    required
                  />
                  <button
                    type="submit"
                    className="chat-verify-btn"
                    disabled={isVerifying || otpCodeInput.trim().length < 6}
                  >
                    {isVerifying ? "Checking..." : "Verify"}
                  </button>
                </form>
              )}

              {verificationStep === "code" && (
                <div className="chat-verify-actions">
                  <span>Sent to {verificationEmail}</span>
                  <button
                    type="button"
                    className="chat-verify-link"
                    onClick={() => {
                      setVerificationStep("email");
                      setOtpCodeInput("");
                      setVerificationError("");
                    }}
                  >
                    Change email
                  </button>
                </div>
              )}

              {verificationError && (
                <p className="chat-verify-error">{verificationError}</p>
              )}
            </div>
          ) : (
            <form className="chat-input-area" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                className="chat-input"
                placeholder="Tell Mithila about your project..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isSending}
                id="chat-input-field"
                autoComplete="off"
              />
              <button
                type="submit"
                className="chat-send-btn"
                disabled={!inputValue.trim() || isSending}
                aria-label="Send message"
                id="chat-send-btn"
              >
                <Send size={18} />
              </button>
            </form>
          )}

          <div className="chat-footer">
            <span>Powered by PeerBros</span>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatWidget;
