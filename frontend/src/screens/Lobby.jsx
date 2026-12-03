import React,{useState,useCallback, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { useSocket } from "../providers/SocketProvider";

const LobbyScreen=()=>{
    const [email,setEmail]=useState("")
    const [roomId,setRoomId]=useState("")

    const socket=useSocket()
    const navigate=useNavigate()
    //console.log(socket)

    const handelSubmit =useCallback((e)=>{
        e.preventDefault()
        socket.emit("room:join",{email,roomId})
    },[socket,email,roomId])

    const handelRoomJoin=useCallback((data)=>{
        const {email,roomId}=data
        console.log(`${email} is joining room ${roomId}`)
        navigate(`/room/${roomId}`)
    },[navigate])
    useEffect(()=>{
        socket.on("room:join",handelRoomJoin)
        return()=>{
            socket.off("room:join",handelRoomJoin)
        }
    },[socket])

    return(<main className="lobby">
        <section className="lobby-hero">
            <div>
                <h1 className="lobby-title">Talk face to face.</h1>
                <p className="lobby-lead">
                    Pick a room name, share it with the person you want to call, and join.
                </p>
            </div>
            <div className="bars" aria-hidden="true">
                <span/><span/><span/><span/><span/>
            </div>
        </section>

        <section className="lobby-panel">
            <form className="lobby-form" onSubmit={handelSubmit}>
                <h2>Join a room</h2>

                <div className="field">
                    <label htmlFor="email">Email</label>
                    <input
                        type="email"
                        id="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e)=>setEmail(e.target.value)}
                    />
                </div>

                <div className="field">
                    <label htmlFor="room">Room name</label>
                    <input
                        type="text"
                        id="room"
                        placeholder="e.g. friday-sync"
                        value={roomId}
                        onChange={(e)=>setRoomId(e.target.value)}
                    />
                </div>

                <button className="btn btn-primary" type="submit">Join room</button>
            </form>
        </section>
    </main>)
}

export default LobbyScreen;