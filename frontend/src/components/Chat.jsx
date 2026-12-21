import { useState, useEffect, useRef, useMemo } from "react";
import { Client } from "@stomp/stompjs";
import api from "../services/api";
import "../App.css";

const colors = ["#6366f1", "#0e7490", "#a16207", "#9333ea", "#be185d", "#047857"];
const emojis = ["😀", "😂", "❤️", "👍", "😊", "🎉", "🔥", "🙌", "🤔", "👋", "😍", "🙏"];
const time = value => new Date(value).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
const day = value => new Date(value).toLocaleDateString();
const sortMessages = (a,b) => new Date(a.sentAt)-new Date(b.sentAt) || a.id-b.id;
function Avatar({name, online}) {
    const color = colors[Array.from(name).reduce((n,c)=>n+c.codePointAt(0),0)%colors.length];
    return <div className="avatar" style={{background:color}}>{name.slice(0,2).toUpperCase()}{online !== undefined && <span className={`status-dot ${online ? "status-online":"status-offline"}`}/>}</div>;
}
export default function Chat({user,onLogout}) {
    const [users,setUsers]=useState([]);
    const [onlineUsers,setOnlineUsers]=useState([]);
    const [selectedUser,setSelectedUser]=useState(null);
    const [messages,setMessages]=useState([]);
    const [content,setContent]=useState("");
    const [connected,setConnected]=useState(false);
    const [error,setError]=useState("");
    const [unreadCounts,setUnreadCounts]=useState({});
    const [typingUsers,setTypingUsers]=useState({});
    const [search,setSearch]=useState("");
    const [filter,setFilter]=useState("all");
    const [emojiOpen,setEmojiOpen]=useState(false);
    const [mobileChat,setMobileChat]=useState(false);
    const [theme,setTheme]=useState(()=>localStorage.getItem("chatflow-theme")==="light"?"light":"dark");
    const clientRef=useRef(null), bottomRef=useRef(null), selectedRef=useRef(null), inputRef=useRef(null);
    const outgoingTimer=useRef(null), typingRecipient=useRef(null), lastTyping=useRef(0), incomingTimers=useRef(new Map());
    const headers=()=>({Authorization:`Bearer ${user.token}`});
    useEffect(()=>{localStorage.setItem("chatflow-theme",theme);},[theme]);
    useEffect(()=>{
        let active=true;
        api.get("/user/all",{headers:{Authorization:`Bearer ${user.token}`}}).then(r=>{if(active)setUsers(r.data);}).catch(()=>{if(active)setError("Unable to load users");});
        return ()=>{active=false;};
    },[user.token]);
    useEffect(()=>{
        let active=true, version=0;
        const receivedIds=new Set(), timers=incomingTimers.current;
        const clearTimers=()=>{clearTimeout(outgoingTimer.current);typingRecipient.current=null;lastTyping.current=0;timers.forEach(clearTimeout);timers.clear();};
        const client=new Client({brokerURL:"ws://localhost:8080/ws",connectHeaders:{Authorization:`Bearer ${user.token}`},reconnectDelay:5000,
            onConnect:()=>{
                if(!active)return;
                const current=++version;
                let presenceUpdated=false;
                setConnected(true);setError("");
                client.subscribe("/topic/online-users",frame=>{if(!active)return;presenceUpdated=true;setOnlineUsers(JSON.parse(frame.body));});
                api.get("/user/online",{headers:{Authorization:`Bearer ${user.token}`}}).then(r=>{if(active&&client.connected&&current===version&&!presenceUpdated)setOnlineUsers(r.data);}).catch(()=>{if(active&&current===version)setError("Unable to load online users");});
                client.subscribe("/user/queue/typing",frame=>{
                    if(!active)return;
                    const data=JSON.parse(frame.body), sender=data.senderUsername;
                    clearTimeout(timers.get(sender));timers.delete(sender);
                    setTypingUsers(p=>({...p,[sender]:data.typing}));
                    if(data.typing)timers.set(sender,setTimeout(()=>{setTypingUsers(p=>({...p,[sender]:false}));timers.delete(sender);},5000));
                });
                client.subscribe("/user/queue/messages",frame=>{
                    if(!active)return;
                    const data=JSON.parse(frame.body);
                    if(receivedIds.has(data.id))return;
                    receivedIds.add(data.id);
                    setMessages(p=>p.some(m=>m.id===data.id)?p:[...p,data]);
                    if(data.recipientUsername===user.username){
                        clearTimeout(timers.get(data.senderUsername));timers.delete(data.senderUsername);
                        setTypingUsers(p=>({...p,[data.senderUsername]:false}));
                        if(data.senderUsername!==user.username&&data.senderUsername!==selectedRef.current)setUnreadCounts(p=>({...p,[data.senderUsername]:(p[data.senderUsername]||0)+1}));
                    }
                });
                client.subscribe("/user/queue/errors", frame => {

                    if (!active) return;

                    const data = JSON.parse(frame.body);

                    setError(data.message || "Unable to send message");

                });
            },onWebSocketClose:()=>{if(active){version++;setConnected(false);setOnlineUsers([]);setTypingUsers({});clearTimers();}},
            onStompError:()=>{if(active)setError("WebSocket messaging failed");}
        });
        clientRef.current=client;client.activate();
        return ()=>{active=false;clearTimers();client.deactivate();if(clientRef.current===client)clientRef.current=null;};
    },[user.token,user.username]);
    function publishTyping(recipient,typing){if(recipient&&clientRef.current?.connected)clientRef.current.publish({destination:"/app/chat.typing",headers:{"content-type":"application/json"},body:JSON.stringify({recipientUsername:recipient,typing})});}
    function stopTyping(){clearTimeout(outgoingTimer.current);if(typingRecipient.current)publishTyping(typingRecipient.current,false);typingRecipient.current=null;lastTyping.current=0;}
    function updateContent(value){
        setContent(value);
        if(!selectedUser||!clientRef.current?.connected)return;
        if(!value.trim()){stopTyping();return;}
        const recipient=selectedUser.username;
        if(typingRecipient.current!==recipient)stopTyping();
        typingRecipient.current=recipient;
        if(Date.now()-lastTyping.current>=1000){publishTyping(recipient,true);lastTyping.current=Date.now();}
        clearTimeout(outgoingTimer.current);outgoingTimer.current=setTimeout(stopTyping,1500);
    }
    async function selectUser(other){
        if(selectedRef.current!==other.username){stopTyping();setContent("");}
        selectedRef.current=other.username;setSelectedUser(other);setMobileChat(true);setEmojiOpen(false);setUnreadCounts(p=>({...p,[other.username]:0}));
        try{const r=await api.get(`/user/chat/history/${encodeURIComponent(other.username)}`,{headers:headers()});setMessages(p=>Array.from(new Map([...p,...r.data].map(m=>[m.id,m])).values()));}catch{setError("Unable to load chat history");}
    }
    function sendMessage(e){e.preventDefault();if(!content.trim()||!selectedUser||!clientRef.current?.connected)return;clientRef.current.publish({destination:"/app/chat.send",headers:{"content-type":"application/json"},body:JSON.stringify({recipientUsername:selectedUser.username,content:content.trim()})});stopTyping();setContent("");setEmojiOpen(false);}
    const latest=useMemo(()=>{const map=new Map();for(const m of [...messages].sort(sortMessages)){const other=m.senderUsername===user.username?m.recipientUsername:m.senderUsername;map.set(other,m);}return map;},[messages,user.username]);
    const filtered=users.filter(u=>u.username.toLowerCase().includes(search.trim().toLowerCase())&&(filter!=="unread"||unreadCounts[u.username]>0)).sort((a,b)=>(new Date(latest.get(b.username)?.sentAt||0)-new Date(latest.get(a.username)?.sentAt||0))||a.username.localeCompare(b.username));
    const conversation=messages.filter(m=>selectedUser&&((m.senderUsername===user.username&&m.recipientUsername===selectedUser.username)||(m.recipientUsername===user.username&&m.senderUsername===selectedUser.username))).sort(sortMessages);
    const isTyping=Boolean(connected&&selectedUser&&typingUsers[selectedUser.username]);
    useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[messages,selectedUser,isTyping,mobileChat]);
    const status=name=>!connected?"Unknown":onlineUsers.includes(name)?"Online":"Offline";
    return <div className={`chat-container premium-chat ${theme} ${mobileChat?"mobile-chat-open":""}`}>
        <aside className="sidebar">
            <div className="cf-brand"><span>💬 ChatFlow</span><button type="button" className="cf-icon" title="Toggle theme" aria-label="Toggle theme" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")}>{theme==="dark"?"☀":"☾"}</button></div>
            <div className="profile"><Avatar name={user.username} online={connected}/><div className="user-info"><h2>{user.username}</h2><span className={connected?"online":"offline"}>{connected?"● Connected":"● Disconnected"}</span></div><button type="button" onClick={()=>{stopTyping();onLogout();}}>Logout</button></div>
            <div className="search-container"><input aria-label="Search users" placeholder="Search chats..." value={search} onChange={e=>setSearch(e.target.value)}/></div>
            <div className="cf-filters"><button className={filter==="all"?"chosen":""} onClick={()=>setFilter("all")}>All chats</button><button className={filter==="unread"?"chosen":""} onClick={()=>setFilter("unread")}>Unread ({Object.values(unreadCounts).reduce((a,b)=>a+b,0)})</button></div>
            <h3 className="users-title">Conversations</h3>
            <div className="cf-user-list">{!filtered.length&&<p className="no-users">No matching chats</p>}{filtered.map(other=>{const m=latest.get(other.username);return <button type="button" key={other.id} className={`user-item ${selectedUser?.id===other.id?"active":""}`} onClick={()=>selectUser(other)}><Avatar name={other.username} online={connected&&onlineUsers.includes(other.username)}/><div className="user-info"><div className="cf-user-top"><span className="username">{other.username}</span>{m&&<small>{time(m.sentAt)}</small>}</div><small className={connected&&typingUsers[other.username]?"typing-status":"cf-preview"}>{connected&&typingUsers[other.username]?"typing...":m?`${m.senderUsername===user.username?"You: ":""}${m.content}`:status(other.username)}</small></div>{unreadCounts[other.username]>0&&<span className="unread-badge">{Math.min(99,unreadCounts[other.username])}{unreadCounts[other.username]>99?"+":""}</span>}</button>;})}</div>
        </aside>
        <main className="chat-main">{error&&<p className="error" role="alert">{error} <button onClick={()=>setError("")}>×</button></p>}{selectedUser?<><header className="chat-header"><button className="cf-back cf-icon" aria-label="Back to chats" onClick={()=>{stopTyping();selectedRef.current=null;setMobileChat(false);setSelectedUser(null);setContent("");setEmojiOpen(false);}}>←</button><Avatar name={selectedUser.username} online={connected&&onlineUsers.includes(selectedUser.username)}/><div className="header-user-info"><h3>{selectedUser.username}</h3><small className={isTyping?"typing-status":status(selectedUser.username)==="Online"?"online-status":"offline-status"}>{isTyping?"typing...":status(selectedUser.username)}</small></div></header>
        <div className="messages">{conversation.length===0&&<p className="cf-date">Start your conversation</p>}{conversation.map((m,i)=><div className="cf-message-row" key={m.id}>{(i===0||day(m.sentAt)!==day(conversation[i-1].sentAt))&&<div className="cf-date">{day(m.sentAt)===day(new Date())?"Today":day(m.sentAt)}</div>}<div className={`message ${m.senderUsername===user.username?"sent":"received"}`}><div>{m.content}</div><small>{time(m.sentAt)}</small></div></div>)}{isTyping&&<div className="typing-indicator" aria-label="User is typing"><span/><span/><span/></div>}<div ref={bottomRef}/></div>
        <form className="message-form" onSubmit={sendMessage}><div className="cf-emoji-wrap"><button type="button" className="cf-icon" aria-label="Choose emoji" aria-expanded={emojiOpen} onClick={()=>setEmojiOpen(v=>!v)}>☺</button>{emojiOpen&&<div className="cf-emoji-picker">{emojis.map(emoji=><button type="button" key={emoji} onClick={()=>{updateContent((content+emoji).slice(0,2000));setEmojiOpen(false);inputRef.current?.focus();}}>{emoji}</button>)}</div>}</div><input ref={inputRef} aria-label="Message" placeholder="Type a message..." value={content} maxLength={2000} onChange={e=>updateContent(e.target.value)} onBlur={stopTyping}/><button type="submit" disabled={!connected||!content.trim()}>Send ➤</button></form></>:<div className="empty-chat"><div className="cf-empty-icon">💬</div><h1>Welcome to ChatFlow</h1><p>Select a conversation to start chatting.</p></div>}</main>
    </div>;
}
