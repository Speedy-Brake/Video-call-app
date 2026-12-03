
import {Server} from 'socket.io'

const io= new Server(8000,{
    cors:true
})

const emailToSocketMapping=new Map()
const socketToEmailMapping=new Map()

io.on("connection",(socket)=>{
    console.log("Connected to",socket.id)
    socket.emit("hello")


    socket.on("room:join",data=>{
        const {email,roomId}=data
        emailToSocketMapping.set(email,socket.id)
        socketToEmailMapping.set(socket.id,email)
        io.to(roomId).emit("user:join",{email,id:socket.id})
        socket.join(roomId)
        io.to(socket.id).emit("room:join",data)
    })


    socket.on("user:call",({to,offer})=>{
        socket.to(to).emit("user:IncomingCall",{from:socket.id,offer})
    })

    socket.on("call:accept",({to,answer})=>{
        io.to(to).emit("user:acceptCall",{from:socket.id,answer})
    })

    socket.on("nego:offer",({offer,to})=>{
        socket.to(to).emit("nego:offer",{from:socket.id,offer})
    })

    socket.on("nego:gotAns",({to,ans})=>{
        io.to(to).emit("nego:Accepted",{from:socket.id,ans})
    })

    socket.on("user:left",({to})=>{
        io.to(to).emit("remote_user:left")
    })
})