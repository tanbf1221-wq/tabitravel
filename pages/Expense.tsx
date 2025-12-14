import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Expense as ExpenseType, CategoryType, Member } from '../types';
import { dataService } from '../services/dataService';

export const Expense: React.FC = () => {
  const [expenses, setExpenses] = useState<ExpenseType[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSplitModal, setShowSplitModal] = useState(false);
  
  // Basic Add State
  const [amountInput, setAmountInput] = useState('');
  
  // Split Bill State
  const [splitAmount, setSplitAmount] = useState('');
  const [splitDescription, setSplitDescription] = useState('');
  const [payerId, setPayerId] = useState<string>('1');
  const [involvedMemberIds, setInvolvedMemberIds] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([
        dataService.getExpenses(),
        dataService.getMembers()
    ]).then(([expData, memData]) => {
        setExpenses(expData);
        setMembers(memData);
        setInvolvedMemberIds(memData.map(m => m.id)); // Default all involved
    });
  }, []);

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const exchangeRate = 0.22; // JPY to TWD approx

  const getMemberName = (id: string) => members.find(m => m.id === id)?.name || '未知';

  const handleAddExpense = () => {
      const newExp: ExpenseType = {
          id: Date.now().toString(),
          amount: parseInt(amountInput),
          currency: 'JPY',
          category: CategoryType.FOOD,
          payerId: '1',
          description: '新支出項目',
          date: new Date().toISOString().split('T')[0]
      };
      setExpenses([newExp, ...expenses]);
      setShowAddModal(false);
      setAmountInput('');
  };

  const handleSplitBill = () => {
      if (!splitAmount || involvedMemberIds.length === 0) return;
      
      const amount = parseInt(splitAmount);
      const payerName = getMemberName(payerId);
      const count = involvedMemberIds.length;
      const perPerson = Math.round(amount / count);

      const newExp: ExpenseType = {
          id: Date.now().toString(),
          amount: amount,
          currency: 'JPY',
          category: CategoryType.OTHER,
          payerId: payerId,
          description: splitDescription || `分帳 (${payerName} 先付)`,
          date: new Date().toISOString().split('T')[0]
      };
      
      setExpenses([newExp, ...expenses]);
      setShowSplitModal(false);
      
      // Reset
      setSplitAmount('');
      setSplitDescription('');
      setInvolvedMemberIds(members.map(m => m.id));
  };

  const toggleInvolved = (id: string) => {
      if (involvedMemberIds.includes(id)) {
          setInvolvedMemberIds(involvedMemberIds.filter(mid => mid !== id));
      } else {
          setInvolvedMemberIds([...involvedMemberIds, id]);
      }
  };

  return (
    <div className="space-y-6">
      {/* Dashboard */}
      <Card className="bg-gradient-to-br from-primary to-[#5B7C99] text-white border-none">
        <div className="flex justify-between items-start mb-4">
           <div>
             <h2 className="text-primary-100 text-sm font-medium">總支出 (日幣)</h2>
             <div className="text-3xl font-bold mt-1">¥{totalSpent.toLocaleString()}</div>
             <div className="text-sm opacity-80 mt-1">≈ NT$ {(totalSpent * exchangeRate).toLocaleString()}</div>
           </div>
           <div className="bg-white/20 p-2 rounded-lg">
             <i className="fa-solid fa-chart-pie text-xl"></i>
           </div>
        </div>
      </Card>

      {/* Action */}
      <div className="grid grid-cols-2 gap-4">
          <Button onClick={() => setShowAddModal(true)} variant="secondary" className="justify-center">
              <i className="fa-solid fa-plus"></i> 記一筆
          </Button>
          <Button onClick={() => setShowSplitModal(true)} variant="outline" className="justify-center">
              <i className="fa-solid fa-calculator"></i> 分帳
          </Button>
      </div>

      {/* List */}
      <div>
        <h3 className="font-bold text-lg mb-3">消費紀錄</h3>
        <div className="space-y-3">
          {expenses.map(exp => (
            <Card key={exp.id} className="flex justify-between items-center !py-3">
              <div className="flex items-center gap-3">
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 text-gray-500`}>
                    <i className={`fa-solid ${exp.category === CategoryType.FOOD ? 'fa-utensils' : 'fa-tag'}`}></i>
                 </div>
                 <div>
                    <div className="font-bold text-ink">{exp.description}</div>
                    <div className="text-xs text-gray-400">{getMemberName(exp.payerId)} 付款</div>
                 </div>
              </div>
              <div className="font-bold text-ink">
                 ¥{exp.amount.toLocaleString()}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Simple Add Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-end sm:items-center justify-center p-4">
              <Card className="w-full max-w-sm animate-bounce-in">
                  <h3 className="text-xl font-bold mb-4">新增支出</h3>
                  <div className="mb-4">
                      <label className="text-xs font-bold text-gray-400 uppercase">金額 (JPY)</label>
                      <input 
                        type="number" 
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        className="w-full text-3xl font-bold border-b-2 border-primary/30 focus:border-primary outline-none py-2 bg-transparent"
                        placeholder="0"
                        autoFocus
                      />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                      <Button variant="outline" onClick={() => setShowAddModal(false)}>取消</Button>
                      <Button onClick={handleAddExpense}>儲存</Button>
                  </div>
              </Card>
          </div>
      )}

      {/* Split Bill Modal */}
      {showSplitModal && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-end sm:items-center justify-center p-4">
              <Card className="w-full max-w-sm animate-bounce-in max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-ink">分帳計算機</h3>
                    <button onClick={() => setShowSplitModal(false)} className="text-gray-400 hover:text-ink">
                        <i className="fa-solid fa-xmark text-xl"></i>
                    </button>
                  </div>

                  <div className="space-y-5">
                      {/* Amount */}
                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase">總金額 (JPY)</label>
                          <input 
                            type="number" 
                            value={splitAmount}
                            onChange={(e) => setSplitAmount(e.target.value)}
                            className="w-full text-3xl font-bold border-b-2 border-primary/30 focus:border-primary outline-none py-2 bg-transparent text-ink"
                            placeholder="0"
                            autoFocus
                          />
                      </div>

                      {/* Description */}
                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">項目名稱</label>
                          <input 
                            type="text" 
                            value={splitDescription}
                            onChange={(e) => setSplitDescription(e.target.value)}
                            className="w-full bg-gray-50 border-2 border-gray-100 rounded-xl px-3 py-2 font-bold text-ink focus:border-primary outline-none"
                            placeholder="例如：居酒屋晚餐"
                          />
                      </div>

                      {/* Who Paid */}
                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">誰先付的？</label>
                          <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
                              {members.map(m => (
                                  <button 
                                    key={m.id}
                                    onClick={() => setPayerId(m.id)}
                                    className={`
                                        flex flex-col items-center flex-shrink-0 transition-all
                                        ${payerId === m.id ? 'opacity-100 scale-110' : 'opacity-50 grayscale hover:opacity-80'}
                                    `}
                                  >
                                      <img src={m.avatarUrl} className={`w-12 h-12 rounded-full border-2 ${payerId === m.id ? 'border-secondary shadow-md' : 'border-transparent'}`} />
                                      <span className="text-xs font-bold mt-1">{m.name}</span>
                                  </button>
                              ))}
                          </div>
                      </div>

                      {/* Split Amongst */}
                      <div>
                          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">分給誰？</label>
                          <div className="grid grid-cols-4 gap-2">
                              {members.map(m => {
                                  const isSelected = involvedMemberIds.includes(m.id);
                                  return (
                                      <button 
                                        key={m.id}
                                        onClick={() => toggleInvolved(m.id)}
                                        className={`
                                            relative rounded-xl p-2 border-2 transition-all flex flex-col items-center
                                            ${isSelected ? 'border-primary bg-primary/5' : 'border-gray-100 bg-gray-50'}
                                        `}
                                      >
                                          <img src={m.avatarUrl} className="w-8 h-8 rounded-full mb-1" />
                                          <span className="text-[10px] font-bold truncate w-full">{m.name}</span>
                                          {isSelected && (
                                              <div className="absolute top-1 right-1 w-3 h-3 bg-primary rounded-full flex items-center justify-center">
                                                  <i className="fa-solid fa-check text-white text-[8px]"></i>
                                              </div>
                                          )}
                                      </button>
                                  );
                              })}
                          </div>
                      </div>

                      {/* Result Preview */}
                      {splitAmount && involvedMemberIds.length > 0 && (
                          <div className="bg-paper p-3 rounded-xl flex justify-between items-center border-2 border-dashed border-gray-300">
                              <span className="text-sm font-bold text-gray-500">每人應付</span>
                              <span className="text-xl font-bold text-primary">
                                  ¥{Math.round(parseInt(splitAmount) / involvedMemberIds.length).toLocaleString()}
                              </span>
                          </div>
                      )}
                  </div>

                  <div className="mt-6">
                      <Button onClick={handleSplitBill} fullWidth disabled={!splitAmount || involvedMemberIds.length === 0}>
                          確認分帳
                      </Button>
                  </div>
              </Card>
          </div>
      )}
    </div>
  );
};