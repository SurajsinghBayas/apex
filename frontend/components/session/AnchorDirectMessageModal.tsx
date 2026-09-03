'use client';

import { useState } from 'react';
import { useAnchorStore } from '@/store/anchorStore';
import { useUiStore } from '@/store/uiStore';
import { X, Bot, Send, MessageSquare, FlaskConical, Info } from 'lucide-react';

type Tab = 'message' | 'inject';

/**
 * AnchorDirectMessageModal — Issue requirement:
 *   "Allow user to send a direct message to a specific anchor"
 *   "Allow live context injection into any anchor"
 *
 * Two tabs:
 *   1. Direct Message — sends a message directly to the anchor (bypassing Legend)
 *   2. Context Injection — modifies anchor's context/system prompt mid-session
 */
export function AnchorDirectMessageModal() {
  const { activeModal, editingAnchorId, closeModal, addNotification } = useUiStore();
  const anchor = useAnchorStore((s) =>
    editingAnchorId ? s.anchors[editingAnchorId] : undefined
  );
  const updateAnchor = useAnchorStore((s) => s.updateAnchor);

  const [tab,           setTab]     = useState<Tab>('message');
  const [message,       setMessage] = useState('');
  const [contextPatch,  setContext] = useState('');
  const [sending,       setSending] = useState(false);

  if (activeModal !== 'anchor-detail' || !anchor || !editingAnchorId) return null;

  const accentColor = anchor.color ?? 'hsl(261,80%,60%)';

  async function handleSendMessage() {
    if (!message.trim()) return;
    setSending(true);

    // In V1: append the message to the anchor's output as a user turn simulation.
    // In V2: this will POST to /api/anchor/{id}/message which forwards to the LLM.
    await new Promise((r) => setTimeout(r, 500)); // simulate network

    updateAnchor(editingAnchorId!, {
      output: (anchor?.output ?? '') + `\n\n---\n**[Direct Message from User]:** ${message.trim()}\n\n*[Anchor response would appear here in V2 with backend integration]*`,
    });

    addNotification({
      type:    'success',
      title:   'Message sent',
      message: `Direct message delivered to ${anchor?.name ?? 'anchor'}`,
    });

    setMessage('');
    setSending(false);
    closeModal();
  }

  async function handleInjectContext() {
    if (!contextPatch.trim()) return;
    setSending(true);

    await new Promise((r) => setTimeout(r, 500));

    // In V1: update the systemPrompt field in anchorStore.
    // In V2: POST to /api/anchor/{id}/context which updates Redis context.
    updateAnchor(editingAnchorId!, {
      systemPrompt: (anchor?.systemPrompt ?? '') + '\n\n[CONTEXT INJECTION]: ' + contextPatch.trim(),
    });

    addNotification({
      type:    'success',
      title:   'Context injected',
      message: `Live context update applied to ${anchor?.name ?? 'anchor'}`,
    });

    setContext('');
    setSending(false);
    closeModal();
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeModal}
        style={{
          position:   'fixed',
          inset:      0,
          background: 'rgba(0,0,0,0.65)',
          zIndex:     100,
          backdropFilter: 'blur(4px)',
        }}
      />

      {/* Modal */}
      <div
        style={{
          position:     'fixed',
          top:          '50%',
          left:         '50%',
          transform:    'translate(-50%, -50%)',
          zIndex:       101,
          width:        540,
          maxWidth:     '95vw',
          background:   'hsl(217,33%,10%)',
          border:       `1.5px solid ${accentColor}50`,
          borderRadius: '18px',
          boxShadow:    `0 24px 60px rgba(0,0,0,0.5), 0 0 40px ${accentColor}20`,
          overflow:     'hidden',
        }}
        className="animate-slide-in-up"
      >
        {/* Header */}
        <div
          style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            padding:        '16px 20px',
            borderBottom:   `1px solid ${accentColor}25`,
            background:     `${accentColor}08`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                background:   `${accentColor}20`,
                border:       `1px solid ${accentColor}40`,
                borderRadius: '8px',
                padding:      '6px',
                display:      'flex',
              }}
            >
              <Bot size={16} color={accentColor} />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                {anchor.name}
              </div>
              <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>
                {anchor.model}
              </div>
            </div>
          </div>

          <button
            onClick={closeModal}
            style={{
              background:   'hsl(var(--secondary))',
              border:       '1px solid hsl(var(--border))',
              borderRadius: '8px',
              padding:      '5px',
              cursor:       'pointer',
              color:        'hsl(var(--muted-foreground))',
              display:      'flex',
            }}
          >
            <X size={15} />
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display:     'flex',
            padding:     '12px 20px 0',
            gap:         4,
            borderBottom: '1px solid hsl(var(--border))',
          }}
        >
          {[
            { id: 'message' as Tab, icon: MessageSquare, label: 'Direct Message' },
            { id: 'inject'  as Tab, icon: FlaskConical,  label: 'Context Injection' },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                display:      'flex',
                alignItems:   'center',
                gap:          6,
                padding:      '8px 14px',
                border:       'none',
                borderBottom: tab === id ? `2px solid ${accentColor}` : '2px solid transparent',
                background:   'transparent',
                cursor:       'pointer',
                color:        tab === id ? accentColor : 'hsl(var(--muted-foreground))',
                fontSize:     13,
                fontWeight:   tab === id ? 600 : 400,
                marginBottom: -1,
                transition:   'color 0.2s',
              }}
            >
              <Icon size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          {tab === 'message' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Info banner */}
              <div
                style={{
                  display:      'flex',
                  gap:          8,
                  background:   'hsl(200,80%,10%)',
                  border:       '1px solid hsl(200,80%,30% / 0.4)',
                  borderRadius: '8px',
                  padding:      '10px 12px',
                }}
              >
                <Info size={13} color="hsl(200,80%,60%)" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>
                  This message goes directly to <strong style={{ color: 'hsl(var(--foreground))' }}>{anchor.name}</strong>,
                  bypassing the Legend orchestrator. Use this to give the anchor additional instructions mid-run.
                </p>
              </div>

              {/* Current anchor context preview */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  ANCHOR CURRENT OUTPUT PREVIEW
                </label>
                <div
                  style={{
                    background:   'hsl(var(--muted) / 0.4)',
                    border:       '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    padding:      '10px',
                    fontSize:     12,
                    color:        'hsl(var(--muted-foreground))',
                    maxHeight:    80,
                    overflowY:    'auto',
                    fontFamily:   'monospace',
                    lineHeight:   1.5,
                  }}
                >
                  {anchor.output
                    ? anchor.output.slice(-200)
                    : 'No output yet — anchor has not started.'}
                </div>
              </div>

              {/* Message input */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  YOUR MESSAGE TO {anchor.name.toUpperCase()}
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`E.g. "Focus more on recent developments from 2024–2026" or "Include specific examples"`}
                  rows={4}
                  style={{
                    width:        '100%',
                    background:   'hsl(var(--background))',
                    border:       `1.5px solid ${message ? accentColor + '80' : 'hsl(var(--border))'}`,
                    borderRadius: '10px',
                    padding:      '12px',
                    color:        'hsl(var(--foreground))',
                    fontSize:     13,
                    resize:       'vertical',
                    outline:      'none',
                    fontFamily:   'var(--font-sans)',
                    lineHeight:   1.6,
                    transition:   'border-color 0.2s',
                  }}
                />
              </div>

              <button
                onClick={handleSendMessage}
                disabled={!message.trim() || sending}
                style={{
                  background:   message.trim() && !sending
                    ? `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`
                    : 'hsl(var(--secondary))',
                  border:       'none',
                  borderRadius: '10px',
                  padding:      '12px',
                  color:        'white',
                  fontWeight:   700,
                  fontSize:     14,
                  cursor:       (!message.trim() || sending) ? 'not-allowed' : 'pointer',
                  display:      'flex',
                  alignItems:   'center',
                  justifyContent: 'center',
                  gap:          8,
                  opacity:      (!message.trim() || sending) ? 0.5 : 1,
                  transition:   'all 0.2s',
                  boxShadow:    message.trim() && !sending ? `0 4px 14px ${accentColor}40` : 'none',
                }}
              >
                <Send size={15} />
                {sending ? 'Sending…' : `Send to ${anchor.name}`}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Info banner */}
              <div
                style={{
                  display:      'flex',
                  gap:          8,
                  background:   'hsl(var(--warning) / 0.1)',
                  border:       '1px solid hsl(var(--warning) / 0.3)',
                  borderRadius: '8px',
                  padding:      '10px 12px',
                }}
              >
                <FlaskConical size={13} color="hsl(var(--warning))" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>
                  <strong style={{ color: 'hsl(var(--foreground))' }}>Live context injection</strong> modifies this anchor&apos;s system prompt
                  mid-session without stopping the run. Use carefully — bad inputs can corrupt anchor output.
                </p>
              </div>

              {/* Current system prompt */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: 6 }}>
                  CURRENT SYSTEM PROMPT
                </label>
                <div
                  style={{
                    background:   'hsl(var(--muted) / 0.4)',
                    border:       '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    padding:      '10px',
                    fontSize:     11,
                    color:        'hsl(var(--muted-foreground))',
                    maxHeight:    80,
                    overflowY:    'auto',
                    fontFamily:   'monospace',
                    lineHeight:   1.5,
                    whiteSpace:   'pre-wrap',
                  }}
                >
                  {anchor.systemPrompt || 'No system prompt set'}
                </div>
              </div>

              {/* Context patch */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'hsl(var(--warning))', display: 'block', marginBottom: 6 }}>
                  CONTEXT TO INJECT (APPENDED TO SYSTEM PROMPT)
                </label>
                <textarea
                  value={contextPatch}
                  onChange={(e) => setContext(e.target.value)}
                  placeholder={`E.g. "Additional constraint: always cite sources" or "New priority: focus only on technical aspects"`}
                  rows={4}
                  style={{
                    width:        '100%',
                    background:   'hsl(var(--background))',
                    border:       `1.5px solid ${contextPatch ? 'hsl(var(--warning) / 0.6)' : 'hsl(var(--border))'}`,
                    borderRadius: '10px',
                    padding:      '12px',
                    color:        'hsl(var(--foreground))',
                    fontSize:     13,
                    resize:       'vertical',
                    outline:      'none',
                    fontFamily:   'var(--font-sans)',
                    lineHeight:   1.6,
                    transition:   'border-color 0.2s',
                  }}
                />
              </div>

              <button
                onClick={handleInjectContext}
                disabled={!contextPatch.trim() || sending}
                style={{
                  background:   contextPatch.trim() && !sending
                    ? 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary-hover)))'
                    : 'hsl(var(--secondary))',
                  border:       'none',
                  borderRadius: '10px',
                  padding:      '12px',
                  color:        contextPatch.trim() ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                  fontWeight:   700,
                  fontSize:     14,
                  cursor:       (!contextPatch.trim() || sending) ? 'not-allowed' : 'pointer',
                  display:      'flex',
                  alignItems:   'center',
                  justifyContent: 'center',
                  gap:          8,
                  opacity:      (!contextPatch.trim() || sending) ? 0.5 : 1,
                  transition:   'all 0.2s',
                }}
              >
                <FlaskConical size={15} />
                {sending ? 'Injecting…' : 'Inject Context Live'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
