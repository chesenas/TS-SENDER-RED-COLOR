"use client"
import HomeContent from "@/components/HomeContent";
import { useAccount } from "wagmi";

export default function Home() {
  const { isConnected } = useAccount()
  return (
    <div>
      {!isConnected ?(
        <div 
 style={{
   // 红色渐变背景
   background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
   borderRadius: '30px',
   border: '1px solid rgba(255, 255, 255, 0.8)',
   width: '1200px',
   height: '600px',
   display: 'flex',
   alignItems: 'center',
   justifyContent: 'center',
   color: 'white',
   // 字体变大（原值16px，改为24px，可按需调整）
   fontSize: '60px',
   // 字体变粗（bold为粗体，也可用数字如700表示）
   fontWeight: 'bold',
   margin: '0 auto', 
   marginTop: '50vh', 
   transform: 'translateY(-50%)'
 }}
>
 please connect a wallet....
</div>

      ):(
        <div>
        <HomeContent />
  </div>

      )
      }
      </div>
  );
}
