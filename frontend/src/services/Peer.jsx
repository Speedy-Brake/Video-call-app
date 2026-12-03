class PeerSurvices{
    constructor(){
        if(!this.peer){
            this.peer=new RTCPeerConnection({
                iceServers:[
                    {
                        urls:[
                            "stun:stun.l.google.com:19302",
                            "stun:global.stun.twilio.com:3478"
                        ]
                    }
                ]
            })
        }
    }

    async set_LocalDescription(ans){
        try{
            if(this.peer){
                await this.peer.setRemoteDescription(new RTCSessionDescription(ans))
            }
        }
        catch(e){
            console.log("Error",e)
        }
    }

    async getAnswer(offer){
        try{
            if(this.peer){
                await this.peer.setRemoteDescription(offer)
                const ans=await this.peer.createAnswer()
                await this.peer.setLocalDescription(new RTCSessionDescription(ans))
                return ans
            }
        }
        catch(e){
            console.log("Error",e)
        }
    }

    async getOffer(){
        try{
            if(this.peer){
                const offer=await this.peer.createOffer()
                await this.peer.setLocalDescription(new RTCSessionDescription(offer))
                return offer
            }
        }
        catch(e){
            console.log("Error",e)
        }
    }
}

export default new PeerSurvices()