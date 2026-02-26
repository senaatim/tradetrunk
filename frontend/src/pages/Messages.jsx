import { useState, useEffect, useRef } from 'react';
import { FaPaperPlane, FaArrowLeft } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getConversations, getConversation, markConversationRead } from '../services/messageService';
import { sendMessage } from '../services/messageService';
import useAuth from '../hooks/useAuth';

export default function Messages() {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef();

    useEffect(() => {
        getConversations().then(res => {
            setConversations(res.data.conversations);
            setLoading(false);
        });
    }, []);

    const openConversation = async (conv) => {
        setActiveConv(conv);
        const res = await getConversation(conv.id);
        setMessages(res.data.messages);
        await markConversationRead(conv.id);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    };

    const handleBack = () => setActiveConv(null);

    const handleSend = async () => {
        if (!newMessage.trim() || !activeConv) return;
        try {
            const recipientId = activeConv.buyer_id === user.id ? activeConv.seller_id : activeConv.buyer_id;
            await sendMessage({
                product_id: activeConv.product_id,
                recipient_id: recipientId,
                content: newMessage
            });
            setNewMessage('');
            const res = await getConversation(activeConv.id);
            setMessages(res.data.messages);
            setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        } catch {
            toast.error('Failed to send message');
        }
    };

    useEffect(() => {
        if (!activeConv) return;
        const interval = setInterval(async () => {
            const res = await getConversation(activeConv.id);
            setMessages(res.data.messages);
        }, 5000);
        return () => clearInterval(interval);
    }, [activeConv]);

    if (loading) return <div className="loading" style={{ padding: 60 }}></div>;

    return (
        <div className="container" style={{ padding: '20px 16px' }}>
            <h1 className="messages-title">Messages</h1>
            <div className="messages-layout">
                {/* Conversation list */}
                <div className={`messages-list card ${activeConv ? 'has-active' : ''}`}>
                    {conversations.length === 0 ? (
                        <div className="empty-state"><h3>No conversations</h3></div>
                    ) : conversations.map(conv => {
                        const otherName = conv.buyer_id === user.id ? conv.seller_name : conv.buyer_name;
                        return (
                            <div
                                key={conv.id}
                                onClick={() => openConversation(conv)}
                                style={{
                                    padding: '14px 16px', borderBottom: '1px solid var(--gray-100)', cursor: 'pointer',
                                    background: activeConv?.id === conv.id ? 'var(--primary-light)' : 'white'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <strong style={{ fontSize: 14 }}>{otherName}</strong>
                                    {conv.unread_count > 0 && (
                                        <span style={{ background: 'var(--primary)', color: 'white', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, flexShrink: 0 }}>
                                            {conv.unread_count}
                                        </span>
                                    )}
                                </div>
                                {conv.product_title && <p style={{ fontSize: 12, color: 'var(--primary)', marginBottom: 2 }}>{conv.product_title}</p>}
                                {conv.last_message && <p style={{ fontSize: 13, color: 'var(--gray-500)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{conv.last_message}</p>}
                            </div>
                        );
                    })}
                </div>

                {/* Chat window */}
                <div className={`messages-chat card ${activeConv ? 'has-active' : ''}`}>
                    {activeConv ? (
                        <>
                            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-200)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 10 }}>
                                <button className="messages-back" onClick={handleBack} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                                    <FaArrowLeft />
                                </button>
                                <span>
                                    {activeConv.buyer_id === user.id ? activeConv.seller_name : activeConv.buyer_name}
                                    {activeConv.product_title && <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--gray-500)', marginLeft: 8 }}>- {activeConv.product_title}</span>}
                                </span>
                            </div>
                            <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
                                {messages.map(msg => (
                                    <div key={msg.id} style={{
                                        display: 'flex',
                                        justifyContent: msg.sender_id === user.id ? 'flex-end' : 'flex-start',
                                        marginBottom: 10
                                    }}>
                                        <div style={{
                                            maxWidth: '80%',
                                            padding: '10px 14px',
                                            borderRadius: 12,
                                            background: msg.sender_id === user.id ? 'var(--primary)' : 'var(--gray-100)',
                                            color: msg.sender_id === user.id ? 'white' : 'var(--gray-800)',
                                            fontSize: 14
                                        }}>
                                            {msg.content}
                                            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 4 }}>
                                                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>
                            <div style={{ padding: 12, borderTop: '1px solid var(--gray-200)', display: 'flex', gap: 8 }}>
                                <input
                                    value={newMessage}
                                    onChange={e => setNewMessage(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                                    placeholder="Type a message..."
                                    style={{ flex: 1, padding: '10px 14px', border: '1px solid var(--gray-300)', borderRadius: 'var(--radius)', fontSize: 16 }}
                                />
                                <button onClick={handleSend} className="btn btn-primary"><FaPaperPlane /></button>
                            </div>
                        </>
                    ) : (
                        <div className="empty-state" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div>
                                <h3>Select a conversation</h3>
                                <p>Choose a conversation from the list to start chatting</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                .messages-title { font-size: 24px; margin-bottom: 20px; }
                .messages-layout {
                    display: grid;
                    grid-template-columns: 320px 1fr;
                    gap: 20px;
                    height: calc(100vh - 200px);
                }
                .messages-list { overflow-y: auto; }
                .messages-chat { display: flex; flex-direction: column; }
                .messages-back { display: none; }
                @media (max-width: 768px) {
                    .messages-layout {
                        grid-template-columns: 1fr;
                        height: calc(100vh - 160px);
                    }
                    .messages-list.has-active {
                        display: none;
                    }
                    .messages-chat {
                        display: none;
                    }
                    .messages-chat.has-active {
                        display: flex;
                    }
                    .messages-back {
                        display: block;
                    }
                }
            `}</style>
        </div>
    );
}
