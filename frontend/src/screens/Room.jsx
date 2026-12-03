import React,{useCallback, useEffect,useRef,useState} from "react";
import { useParams,useNavigate } from "react-router-dom";
import { useSocket } from "../providers/SocketProvider";
import Peer from "../services/Peer";

const RoomScreen=()=>{
    const {roomId}=useParams()
    const navigate=useNavigate()
    const socket=useSocket()
    const [remoteSocketId,setRemoteSocketId]=useState(null)
    const [remoteEmailId,setRemoteEmailId]=useState("")
    const [mystream,setMystream]=useState()
    const [remoteStream,setRemoteStream]=useState()
    const videoRef=useRef(null)
    const remote_videoRef=useRef(null)
    //const isInitialCall = useRef(false)

    const handelNewUser_Joined=useCallback(async(data)=>{
        const {email,id}=data
        console.log(`${email} has joined the room with socket Id:${id}`)
        setRemoteEmailId(email)
        setRemoteSocketId(id)
    },[setRemoteSocketId])

    const sendStream=useCallback(async()=>{
        for(const track of mystream.getTracks()){
            Peer.peer.addTrack(track,mystream)
        }
    },[mystream])

    const handelIncomingCall=useCallback(async({from,offer})=>{
        console.log("Incoming call:",from,offer)
        setRemoteSocketId(from)
         const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true})
        setMystream(stream)
        if(stream){
            stream.getTracks().forEach(track => {
                Peer.peer.addTrack(track, stream);
            });
        }
        else{
            console.log("Undefined Stream!!")
        }
        const answer=await Peer.getAnswer(offer)
        socket.emit("call:accept",{to:from,answer})
    },[socket])

    const handelCallAccepted=useCallback(async({from,answer})=>{
        await Peer.set_LocalDescription(answer)
        const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true})
        setMystream(stream)
        stream.getTracks().forEach(track => {
            Peer.peer.addTrack(track, stream)
        })
        console.log(`${from} has accepted call :${answer}`)
    },[])

    const handelCallUser=useCallback(async()=>{
        //isInitialCall.current = true
        const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true})
        setMystream(stream)
        stream.getTracks().forEach(track => {
            Peer.peer.addTrack(track, stream)
        })
        const offer =await Peer.getOffer()
        socket.emit("user:call",{to:remoteSocketId,offer})
    },[remoteSocketId,socket])

    const handel_NegotiationNeeded=useCallback(async()=>{
        /*if (isInitialCall.current) {
            isInitialCall.current = false
            return
        }

        if (Peer.peer.signalingState !== "stable") return;*/

        const offer= await Peer.getOffer()
        socket.emit("nego:offer",{offer,to:remoteSocketId})
    },[remoteSocketId,socket])

    const handel_NegoCallIncoming=useCallback(async({from,offer})=>{
        const ans=await Peer.getAnswer(offer)
        socket.emit("nego:gotAns",{to:from,ans})
    },[socket])

    const handel_NegoAccepted=useCallback(async({ans})=>{
        //if(mystream) sendStream()
        if(!ans){
            console.log("No answer!!")
            return
        }
        await Peer.set_LocalDescription(ans)
        console.log("Negotiation is Done!!")
    },[mystream,sendStream])

    const handel_HangUp=useCallback(async()=>{
        console.log("Hanging Up")
        mystream?.getTracks().forEach(t=>t.stop())
        setMystream(null)
        if(videoRef.current)videoRef.current.srcObject=null
        if(remote_videoRef.current)remote_videoRef.current.srcObject=null
        setRemoteStream(null)
        socket.emit("user:left",{to:remoteSocketId})
        navigate("/")
    },[mystream])

    const handel_RemoteUserLeft=useCallback(async()=>{
        console.log(`${remoteSocketId} has left`)
        if(remote_videoRef.current)remote_videoRef.current.srcObject=null
        setRemoteStream(null)
        setRemoteSocketId("")
    },[])

    useEffect(()=>{
       const handelTrack = (e) => {
        const remoteStream = e.streams[0];

        console.log("Remote tracks:", remoteStream.getTracks());
        console.log("Video track:", remoteStream.getVideoTracks());
        console.log("Video track state:", remoteStream.getVideoTracks()[0]?.readyState);

        setRemoteStream(prev => (prev && prev.id === remoteStream.id ? prev : remoteStream))
    };

    Peer.peer.addEventListener("track", handelTrack);

    return () => {
        Peer.peer.removeEventListener("track", handelTrack);
    }},[])

    useEffect(()=>{
        socket.on("user:join",handelNewUser_Joined)
        socket.on("user:IncomingCall",handelIncomingCall)
        socket.on("user:acceptCall",handelCallAccepted)
        socket.on("nego:offer",handel_NegoCallIncoming)
        socket.on("nego:Accepted",handel_NegoAccepted)
        socket.on("remote_user:left",handel_RemoteUserLeft)
        return()=>{
            socket.off("user:join",handelNewUser_Joined)
            socket.off("user:IncomingCall",handelIncomingCall)
            socket.off("user:acceptCall",handelCallAccepted)
            socket.off("nego:offer",handel_NegoCallIncoming)
            socket.off("nego:Accepted",handel_NegoAccepted)
            socket.off("remote_user:left",handel_RemoteUserLeft)
        }
    },[socket,handelNewUser_Joined,handelIncomingCall,handelCallAccepted,handel_NegoCallIncoming,handel_NegoAccepted])


    useEffect(()=>{
        Peer.peer.addEventListener("negotiationneeded",handel_NegotiationNeeded)
        return()=>{
            Peer.peer.removeEventListener("negotiationneeded",handel_NegotiationNeeded)
        }
    },[handel_NegotiationNeeded])

    useEffect(()=>{
        if(videoRef.current && mystream){
            videoRef.current.srcObject=mystream
        }
    },[mystream])

    useEffect(()=>{
        if (remote_videoRef.current && remoteStream) {
         const v = remote_videoRef.current
         if (v && remoteStream && v.srcObject !== remoteStream) {
                v.srcObject = remoteStream
         }

        remote_videoRef.current.play()
            .then(() => console.log("Remote video playing"))
            .catch(err => console.log("Playback error:", err));
    }
    },[remoteStream])


    return(
        <main className="room">
            <header className="room-bar">
                <h1 className="room-title">Room <span>{roomId}</span></h1>
                <div className={`status ${remoteSocketId ? "on" : "off"}`}>
                    {remoteSocketId ? "Connected" : "No one is here"}
                </div>
            </header>

            <section className="stage">
                {remoteStream ? (
                    <video
                        className="remote-video"
                        ref={remote_videoRef}
                        autoPlay
                        playsInline
                    />
                ) : (
                    <div className="stage-empty">
                        {remoteSocketId ? (
                            <>
                                <p>{remoteEmailId || "Someone"} is waiting in this room.</p>
                                <button className="btn btn-primary" onClick={handelCallUser}>
                                    Admit {remoteEmailId}
                                </button>
                            </>
                        ) : (
                            <p>Waiting for someone to join. Share the room name with them.</p>
                        )}
                    </div>
                )}

                {mystream && (
                    <div className="self-view">
                        <video
                            ref={videoRef}
                            autoPlay
                            muted
                            playsInline
                        />
                        <small>You</small>
                    </div>
                )}
            </section>

            <div className="controls">
                {remoteStream && (
                    <button className="btn btn-danger" onClick={handel_HangUp}>Hang up</button>
                )}
            </div>
        </main>
    )
}

export default RoomScreen