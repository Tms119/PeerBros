import { useState, useCallback, useRef, useEffect } from 'react';
import { useAction } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { OPENING_MESSAGE, OPENING_QUICK_REPLIES } from './chatConstants';

const CONVERSATION_STORAGE_KEY = 'peerbros_chat_conversation_id';

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getStoredConversationId() {
  try {
    const existing = localStorage.getItem(CONVERSATION_STORAGE_KEY);
    if (existing) return existing;
    const fresh = generateId();
    localStorage.setItem(CONVERSATION_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return generateId();
  }
}

function getConvexSiteUrl() {
  const explicit = import.meta.env.VITE_CONVEX_SITE_URL;
  if (explicit) return explicit.replace(/\/+$/, '');
  const cloudUrl = import.meta.env.VITE_CONVEX_URL;
  if (cloudUrl) {
    return cloudUrl.replace(/\.convex\.cloud\/?$/, '.convex.site').replace(/\/+$/, '');
  }
  return null;
}

/**
 * Custom hook for managing chat state, IP-logged HTTP endpoints,
 * email OTP verification, lock enforcement, and typing delays.
 */
export function useChatState() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: OPENING_MESSAGE },
  ]);
  const [quickReplies, setQuickReplies] = useState(OPENING_QUICK_REPLIES);
  const [isTyping, setIsTyping] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const [fallbackStep, setFallbackStep] = useState(0);
  const [fallbackData, setFallbackData] = useState({ name: '', email: '', service_type: '', notes: '' });
  const [conversationId, setConversationId] = useState(() => getStoredConversationId());

  // Security & verification state
  const [isLocked, setIsLocked] = useState(false);
  const [requiresVerification, setRequiresVerification] = useState(false);
  const [verificationStep, setVerificationStep] = useState('email'); // 'email' | 'code'
  const [verificationEmail, setVerificationEmail] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const pendingMessageRef = useRef(null);
  const messagesEndRef = useRef(null);

  const submitFallbackAction = useAction(api.fallback.submitFallbackLead);

  // Check server-side IP / lock status on mount so reloads cannot bypass blocks
  useEffect(() => {
    const siteUrl = getConvexSiteUrl();
    if (!siteUrl) return;

    let cancelled = false;
    fetch(`${siteUrl}/chat/status?conversation_id=${encodeURIComponent(conversationId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((status) => {
        if (cancelled || !status) return;
        if (status.locked || status.blocked) {
          setIsLocked(true);
          setQuickReplies([]);
          setMessages((prev) => {
            if (prev.some((m) => m.isClosedNotice)) return prev;
            return [
              ...prev,
              {
                role: 'assistant',
                content:
                  'This chat has been closed because previous messages were unrelated to a PeerBros project inquiry.',
                isClosedNotice: true,
              },
            ];
          });
        }
      })
      .catch(() => {
        // Ignore transient status fetch failure on mount
      });

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isFallbackMode, requiresVerification, isLocked]);

  const dispatchMessage = useCallback(
    async (trimmedText, currentMessages) => {
      const siteUrl = getConvexSiteUrl();
      if (!siteUrl) {
        throw new Error('Convex HTTP endpoint is not configured');
      }

      const history = currentMessages.slice(1, -1).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch(`${siteUrl}/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation_id: conversationId,
          message: trimmedText,
          history,
        }),
      });

      const result = await res.json();

      if (!res.ok || result.rate_limited || result.error) {
        throw new Error(result.error || 'API Failure or Rate Limit');
      }

      const responseDelay = 500 + Math.random() * 600;
      await new Promise((resolve) => setTimeout(resolve, responseDelay));
      setIsTyping(false);

      if (result.locked) {
        setIsLocked(true);
        setQuickReplies([]);
        setRequiresVerification(false);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: result.reply, isClosedNotice: true },
        ]);
        return;
      }

      if (result.requires_verification) {
        pendingMessageRef.current = trimmedText;
        setRequiresVerification(true);
        setVerificationStep('email');
        setVerificationError('');
        setQuickReplies([]);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: result.reply },
        ]);
        return;
      }

      const phase = result.extracted_fields?.conversation_phase;
      const isComplete = phase === 'complete';

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: result.reply, isSuccess: isComplete },
      ]);

      if (result.quick_replies && result.quick_replies.length > 0) {
        setQuickReplies(result.quick_replies);
      }
    },
    [conversationId]
  );

  const sendMessage = useCallback(
    async (text) => {
      const trimmed = text.trim();
      if (!trimmed || isSending || isLocked || requiresVerification) return;

      const userMessage = { role: 'user', content: trimmed };
      const currentMessages = [...messages, userMessage];

      setMessages(currentMessages);
      setQuickReplies([]);
      setIsSending(true);

      if (isFallbackMode) {
        setTimeout(() => setIsTyping(true), 400);

        const delay = 800 + Math.random() * 500;
        setTimeout(async () => {
          setIsTyping(false);
          if (fallbackStep === 1) {
            setFallbackData((prev) => ({ ...prev, name: trimmed }));
            setFallbackStep(2);
            setMessages((prev) => [
              ...prev,
              { role: 'assistant', content: 'Got it! And what is the best email to reach you at?' },
            ]);
          } else if (fallbackStep === 2) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(trimmed)) {
              setMessages((prev) => [
                ...prev,
                {
                  role: 'assistant',
                  content: "That doesn't look like a valid email address. Could you double-check it for me?",
                },
              ]);
              setIsSending(false);
              return;
            }

            let validatedEmail = trimmed.toLowerCase();
            const siteUrl = getConvexSiteUrl();
            if (siteUrl) {
              try {
                const checkRes = await fetch(`${siteUrl}/chat/validate-email`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: trimmed }),
                });
                const checkJson = await checkRes.json();
                if (!checkRes.ok || !checkJson.valid) {
                  setMessages((prev) => [
                    ...prev,
                    {
                      role: 'assistant',
                      content:
                        checkJson.reason ||
                        'Please provide a real, working email address so our team can reach you.',
                    },
                  ]);
                  setIsSending(false);
                  return;
                }
                validatedEmail = checkJson.email || validatedEmail;
              } catch {
                // If endpoint is unreachable, submitFallbackAction still validates server-side at step 4
              }
            }

            setFallbackData((prev) => ({ ...prev, email: validatedEmail }));
            setFallbackStep(3);
            setMessages((prev) => [
              ...prev,
              { role: 'assistant', content: 'Perfect. What kind of project are you looking to build?' },
            ]);
            setQuickReplies(['Website', 'Ecommerce', 'CRM', 'Other']);
          } else if (fallbackStep === 3) {
            setFallbackData((prev) => ({ ...prev, service_type: trimmed.toLowerCase() }));
            setFallbackStep(4);
            setMessages((prev) => [
              ...prev,
              {
                role: 'assistant',
                content: 'Awesome. Any quick details or notes you want to share before I pass this to the team?',
              },
            ]);
          } else if (fallbackStep === 4) {
            setFallbackData((prev) => ({ ...prev, notes: trimmed }));

            try {
              const res = await submitFallbackAction({
                conversation_id: conversationId,
                name: fallbackData.name,
                email: fallbackData.email,
                service_type: fallbackData.service_type || 'other',
                notes: trimmed,
              });

              if (!res?.success) {
                setFallbackStep(2);
                setMessages((prev) => [
                  ...prev,
                  {
                    role: 'assistant',
                    content:
                      res?.error || 'Please enter a real email address so our team can reach you.',
                  },
                ]);
                setIsSending(false);
                return;
              }

              setFallbackStep(5);
              setMessages((prev) => [
                ...prev,
                {
                  role: 'assistant',
                  content: 'All set! I will pass this directly to the team and they will reach out to you shortly.',
                  isSuccess: true,
                },
              ]);
            } catch (err) {
              console.error('Fallback submission failed:', err);
              setMessages((prev) => [
                ...prev,
                {
                  role: 'assistant',
                  content: 'Something went wrong submitting that. Please email sayem@peerbros.com directly.',
                },
              ]);
            }
          } else if (fallbackStep >= 5) {
            setMessages((prev) => [
              ...prev,
              { role: 'assistant', content: 'Your details have already been submitted. We will be in touch soon!' },
            ]);
          }
          setIsSending(false);
        }, delay);

        return;
      }

      const typingDelay = 250 + Math.random() * 300;
      const typingTimer = setTimeout(() => setIsTyping(true), typingDelay);

      try {
        await dispatchMessage(trimmed, currentMessages);
      } catch (error) {
        clearTimeout(typingTimer);
        console.error('Chat error:', error);
        setIsTyping(false);
        setIsFallbackMode(true);
        setFallbackStep(1);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              'Our system is a bit busy right now. I can take a message for the team though. First off, what is your name?',
          },
        ]);
      } finally {
        clearTimeout(typingTimer);
        setIsSending(false);
      }
    },
    [
      messages,
      isSending,
      isLocked,
      requiresVerification,
      isFallbackMode,
      fallbackStep,
      fallbackData,
      conversationId,
      dispatchMessage,
      submitFallbackAction,
    ]
  );

  const requestVerificationCode = useCallback(
    async (emailInput) => {
      const siteUrl = getConvexSiteUrl();
      if (!siteUrl) return;
      const cleanEmail = emailInput.trim();
      if (!cleanEmail) {
        setVerificationError('Please enter your email address.');
        return;
      }

      setIsVerifying(true);
      setVerificationError('');
      try {
        const res = await fetch(`${siteUrl}/chat/request-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation_id: conversationId,
            email: cleanEmail,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setVerificationError(data.error || 'Could not send verification code.');
          return;
        }
        setVerificationEmail(cleanEmail);
        setVerificationStep('code');
      } catch {
        setVerificationError('Network error while sending code. Please try again.');
      } finally {
        setIsVerifying(false);
      }
    },
    [conversationId]
  );

  const submitVerificationCode = useCallback(
    async (codeInput) => {
      const siteUrl = getConvexSiteUrl();
      if (!siteUrl) return;
      const cleanCode = codeInput.trim();
      if (!cleanCode) {
        setVerificationError('Enter the 6-digit code sent to your email.');
        return;
      }

      setIsVerifying(true);
      setVerificationError('');
      try {
        const res = await fetch(`${siteUrl}/chat/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversation_id: conversationId,
            email: verificationEmail,
            code: cleanCode,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setVerificationError(data.error || 'Invalid code. Please try again.');
          return;
        }

        setRequiresVerification(false);
        setVerificationStep('email');
        setVerificationError('');

        const pendingText = pendingMessageRef.current;
        pendingMessageRef.current = null;

        if (pendingText) {
          setIsSending(true);
          setIsTyping(true);
          try {
            await dispatchMessage(pendingText, messages);
          } catch {
            setIsTyping(false);
            setMessages((prev) => [
              ...prev,
              {
                role: 'assistant',
                content: 'Your email is verified! Please resend your last message to continue.',
              },
            ]);
          } finally {
            setIsSending(false);
          }
        } else {
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: 'Email verified! How can we help with your project?' },
          ]);
        }
      } catch {
        setVerificationError('Network error while verifying code. Please try again.');
      } finally {
        setIsVerifying(false);
      }
    },
    [conversationId, verificationEmail, dispatchMessage, messages]
  );

  const handleQuickReply = useCallback(
    (text) => {
      sendMessage(text);
    },
    [sendMessage]
  );

  const resetChat = useCallback(() => {
    // Prevent flagged or locked visitors from bypassing limits via Reset
    if (isLocked || requiresVerification) return;

    const freshId = generateId();
    try {
      localStorage.setItem(CONVERSATION_STORAGE_KEY, freshId);
    } catch {
      // ignore storage errors
    }
    setConversationId(freshId);
    setMessages([{ role: 'assistant', content: OPENING_MESSAGE }]);
    setQuickReplies(OPENING_QUICK_REPLIES);
    setIsTyping(false);
    setIsSending(false);
    setIsFallbackMode(false);
    setFallbackStep(0);
    setFallbackData({ name: '', email: '', service_type: '', notes: '' });
  }, [isLocked, requiresVerification]);

  return {
    messages,
    quickReplies,
    isTyping,
    isSending,
    isLocked,
    requiresVerification,
    verificationStep,
    setVerificationStep,
    verificationEmail,
    setVerificationEmail,
    verificationError,
    setVerificationError,
    isVerifying,
    requestVerificationCode,
    submitVerificationCode,
    sendMessage,
    handleQuickReply,
    resetChat,
    messagesEndRef,
  };
}
