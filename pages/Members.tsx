import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Member } from '../types';
import { dataService } from '../services/dataService';

export const Members: React.FC = () => {
    const [members, setMembers] = useState<Member[]>([]);
    
    useEffect(() => {
        dataService.getMembers().then(setMembers);
    }, []);

    const handleInvite = async () => {
        const name = prompt("請輸入朋友的名字：");
        if (name && name.trim()) {
            const newMember: Member = { 
                id: Date.now().toString(), 
                name: name.trim(), 
                avatarUrl: `https://picsum.photos/200?random=${Date.now()}` 
            };
            await dataService.addMember(newMember);
            setMembers([...members, newMember]);
        }
    };

    return (
        <div className="space-y-6">
             <h1 className="text-2xl font-bold text-ink">旅伴成員</h1>
             
             <div className="grid grid-cols-2 gap-4">
                 {members.map(member => (
                     <Card key={member.id} className="flex flex-col items-center py-6 text-center">
                         <div className="relative mb-3">
                             <img src={member.avatarUrl} alt={member.name} className="w-20 h-20 rounded-full border-4 border-paper shadow-sm" />
                             <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-400 rounded-full border-2 border-white"></div>
                         </div>
                         <h3 className="font-bold text-lg text-ink">{member.name}</h3>
                         <p className="text-xs text-gray-400 uppercase tracking-wider font-bold mt-1">旅行者</p>
                     </Card>
                 ))}
                 
                 {/* Add Member Button */}
                 <button 
                    onClick={handleInvite}
                    className="flex flex-col items-center justify-center py-6 border-2 border-dashed border-gray-300 rounded-2xl text-gray-400 hover:text-primary hover:border-primary hover:bg-white/50 transition-all active:scale-95"
                 >
                     <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                         <i className="fa-solid fa-plus text-xl"></i>
                     </div>
                     <span className="font-bold">邀請新成員</span>
                 </button>
             </div>
        </div>
    );
}