import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Home,
  Settings,
  CheckCircle,
  CalendarDays,
  Coins,
  Plus,
  Trash2,
  ChevronRight,
  Sparkles,
  Shirt,
  Dog,
  Hand,
  DoorOpen,
  Bed,
  Lock,
  ChevronDown,
  ChevronUp,
  Clock,
  Calendar,
  Wallet,
  ShoppingBag,
  PiggyBank,
} from 'lucide-react';

// ==========================================
// ★★★ ここを自分のSupabaseの鍵に書き換える！ ★★★
// ==========================================
const supabaseUrl = 'https://rixkdtjqlqgluhdwfvxp.supabase.co';
const supabaseKey = 'sb_publishable_KjHlEOU03mklsUt7zeFO5g_GhpoSxcr';
const supabase = createClient(supabaseUrl, supabaseKey);

const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Shirt,
  Dog,
  Hand,
  DoorOpen,
  Bed,
};
const AVAILABLE_ICONS = Object.keys(ICON_MAP);
const STAMPS = ['💮', '🌟', '💖', '👍', '✨'];

const generateMathProblem = () => {
  const num1 = Math.floor(Math.random() * 7) + 3;
  const num2 = Math.floor(Math.random() * 7) + 3;
  return { question: `${num1} × ${num2}`, answer: (num1 * num2).toString() };
};

const SlideConfirm = ({
  onConfirm,
  text,
  colorClass = '#3b82f6',
  activeColorClass = '#2563eb',
}: any) => {
  const [value, setValue] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isTriggered, setIsTriggered] = useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!isDragging || isTriggered || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    let newValue = ((clientX - rect.left) / rect.width) * 100;
    newValue = Math.max(0, Math.min(newValue, 100));
    setValue(newValue);

    if (newValue >= 90) {
      setIsTriggered(true);
      setIsDragging(false);
      onConfirm();
      setTimeout(() => {
        setValue(0);
        setIsTriggered(false);
      }, 500);
    }
  };

  const handleEnd = () => {
    setIsDragging(false);
    if (!isTriggered && value < 90) setValue(0);
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '56px',
        backgroundColor: '#f3f4f6',
        borderRadius: '1rem',
        overflow: 'hidden',
        border: '2px solid #e5e7eb',
        userSelect: 'none',
        touchAction: 'none',
        cursor: 'pointer',
      }}
      onMouseDown={() => !isTriggered && setIsDragging(true)}
      onMouseMove={(e) => handleMove(e.clientX)}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={() => !isTriggered && setIsDragging(true)}
      onTouchMove={(e) => handleMove(e.touches[0].clientX)}
      onTouchEnd={handleEnd}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          height: '100%',
          width: `${value}%`,
          backgroundColor: value > 0 ? activeColorClass : colorClass,
          transition: !isDragging ? 'all 0.3s' : 'none',
        }}
      ></div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          fontWeight: 'bold',
          color: value > 40 ? 'white' : '#6b7280',
        }}
      >
        {text}{' '}
        <ChevronRight
          style={{
            marginLeft: '8px',
            width: '20px',
            height: '20px',
            color: value > 40 ? 'white' : '#9ca3af',
          }}
        />
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [tasks, setTasks] = useState<any[]>([]);
  const [records, setRecords] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<any[]>([]);

  // 保護者モード用
  const [isSettingsUnlocked, setIsSettingsUnlocked] = useState(false);
  const [mathProblem, setMathProblem] = useState({ question: '', answer: '' });
  const [adultCheckAnswer, setAdultCheckAnswer] = useState('');
  const [adultCheckError, setAdultCheckError] = useState(false);

  // フォーム用
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskPrice, setNewTaskPrice] = useState(10);
  const [newTaskIcon, setNewTaskIcon] = useState('Sparkles');
  const [approveModalData, setApproveModalData] = useState<any>(null);
  const [commentInput, setCommentInput] = useState('');
  const [selectedStamp, setSelectedStamp] = useState('💮');
  const [isSpendModalOpen, setIsSpendModalOpen] = useState(false);
  const [spendAmount, setSpendAmount] = useState<number | ''>('');
  const [spendMemo, setSpendMemo] = useState('');

  useEffect(() => {
    fetchData();
    setMathProblem(generateMathProblem());
  }, []);

  const fetchData = async () => {
    const { data: tasksData } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: true });
    if (tasksData) setTasks(tasksData);
    const { data: recordsData } = await supabase
      .from('records')
      .select('*')
      .order('created_at', { ascending: false });
    if (recordsData) setRecords(recordsData);
    const { data: settlementsData } = await supabase
      .from('settlements')
      .select('*')
      .order('created_at', { ascending: false });
    if (settlementsData) setSettlements(settlementsData);
  };

  const handleTabChange = (tabName: string) => {
    setActiveTab(tabName);
    if (tabName === 'settings') {
      setIsSettingsUnlocked(false);
      setMathProblem(generateMathProblem());
      setAdultCheckAnswer('');
      setAdultCheckError(false);
    }
  };

  const handleDoTask = async (task: any) => {
    const tempRecord = {
      id: Date.now().toString(),
      task_id: task.id,
      task_name: task.name,
      price: task.price,
      icon: task.icon,
      color: task.color,
      status: 'pending',
    };
    setRecords([tempRecord, ...records]);
    alert('かくにんまち に なりました！');
    await supabase
      .from('records')
      .insert([
        {
          task_id: task.id,
          task_name: task.name,
          price: task.price,
          icon: task.icon,
          color: task.color,
          status: 'pending',
        },
      ]);
    fetchData();
  };

  const handleApprove = async () => {
    if (!approveModalData) return;
    const updatedRecords = records.map((r) =>
      r.id === approveModalData.id
        ? {
            ...r,
            status: 'approved',
            parent_comment: commentInput,
            stamp: selectedStamp,
          }
        : r
    );
    setRecords(updatedRecords);
    setApproveModalData(null);
    await supabase
      .from('records')
      .update({
        status: 'approved',
        parent_comment: commentInput,
        stamp: selectedStamp,
        approved_at: Date.now(),
      })
      .eq('id', approveModalData.id);
    fetchData();
  };

  const handleReject = async (id: string) => {
    if (window.confirm('ほんとに けしますか？')) {
      setRecords(records.filter((r) => r.id !== id));
      await supabase.from('records').delete().eq('id', id);
    }
  };

  const handleSettle = async () => {
    const approved = records.filter((r) => r.status === 'approved');
    if (approved.length === 0) return;
    const totalAmount = approved.reduce((sum, r) => sum + r.price, 0);
    await supabase
      .from('settlements')
      .insert([{ period: 'おこづかいGET!', total_amount: totalAmount }]);
    await supabase
      .from('records')
      .update({ status: 'settled' })
      .eq('status', 'approved');
    alert(`${totalAmount} 円を ちょきんばこ に入れました！`);
    fetchData();
  };

  const handleSpendMoney = async () => {
    const amount = Number(spendAmount);
    if (!amount || amount <= 0) return alert('正しい金額を入れてね');
    if (amount > currentBankBalance) return alert('ちょきん が足りないよ！');
    await supabase
      .from('settlements')
      .insert([{ period: spendMemo || 'おかいもの', total_amount: -amount }]);
    setIsSpendModalOpen(false);
    setSpendAmount('');
    setSpendMemo('');
    alert(`${amount}円 つかいました！`);
    fetchData();
  };

  const handleAddTask = async () => {
    if (!newTaskName) return alert('名前を入力してください');
    const colors = [
      '#3b82f6',
      '#ec4899',
      '#f59e0b',
      '#10b981',
      '#f97316',
      '#6366f1',
    ];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    await supabase
      .from('tasks')
      .insert([
        {
          name: newTaskName,
          price: newTaskPrice,
          icon: newTaskIcon,
          color: randomColor,
        },
      ]);
    setNewTaskName('');
    setNewTaskPrice(10);
    alert('新しいお手伝いを追加しました！');
    fetchData();
  };

  const handleDeleteTask = async (id: string) => {
    if (window.confirm('このお手伝いをリストから削除しますか？')) {
      await supabase.from('tasks').delete().eq('id', id);
      fetchData();
    }
  };

  // --- 過去の記録を消す機能（保護者用） ---
  const handleDeleteRecord = async (id: string) => {
    if (window.confirm('このお手伝い明細を完全に削除しますか？')) {
      setRecords(records.filter((r) => r.id !== id));
      await supabase.from('records').delete().eq('id', id);
      fetchData();
    }
  };

  const handleDeleteSettlement = async (id: string) => {
    if (
      window.confirm(
        'このおさいふ履歴を削除しますか？（現在のちょきんばこの残高も元に戻ります）'
      )
    ) {
      setSettlements(settlements.filter((s) => s.id !== id));
      await supabase.from('settlements').delete().eq('id', id);
      fetchData();
    }
  };

  const verifySettingsAdult = () => {
    if (adultCheckAnswer === mathProblem.answer) {
      setIsSettingsUnlocked(true);
      setAdultCheckAnswer('');
      setAdultCheckError(false);
    } else {
      setAdultCheckError(true);
      setMathProblem(generateMathProblem());
      setAdultCheckAnswer('');
    }
  };

  const pendingRecords = records.filter((r) => r.status === 'pending');
  const approvedRecords = records.filter((r) => r.status === 'approved');
  const settledRecords = records.filter((r) => r.status === 'settled');

  const currentUnsettledTotal = approvedRecords.reduce(
    (sum, r) => sum + r.price,
    0
  );
  const currentBankBalance = settlements.reduce(
    (sum, s) => sum + s.total_amount,
    0
  );

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyTotal = settledRecords
    .filter((r) => {
      const d = new Date(r.approved_at || r.created_at);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, r) => sum + r.price, 0);

  const yearlyTotal = settledRecords
    .filter((r) => {
      const d = new Date(r.approved_at || r.created_at);
      return d.getFullYear() === currentYear;
    })
    .reduce((sum, r) => sum + r.price, 0);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const d = new Date(timestamp);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  const STYLES = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#fefce8',
      fontFamily: 'sans-serif',
      paddingBottom: '100px',
      paddingTop: '20px',
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '1.5rem',
      padding: '1rem',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      marginBottom: '1rem',
    },
    navBtn: {
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      padding: '0.5rem',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
    },
    input: {
      width: '100%',
      padding: '12px',
      border: '1px solid #d1d5db',
      borderRadius: '0.5rem',
      marginBottom: '12px',
      fontSize: '16px',
      boxSizing: 'border-box' as const,
    },
  };

  return (
    <div style={STYLES.container}>
      <main style={{ maxWidth: '400px', margin: '0 auto', padding: '0 16px' }}>
        {/* HOME */}
        {activeTab === 'home' && (
          <div>
            <div
              style={{
                ...STYLES.card,
                textAlign: 'center',
                borderBottom: '4px solid #fef08a',
              }}
            >
              <h2
                style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}
              >
                おてつだい リスト
              </h2>
            </div>
            {tasks.map((task) => {
              const IconComp = ICON_MAP[task.icon] || Sparkles;
              const isPending = pendingRecords.some(
                (r) => r.task_id === task.id
              );
              return (
                <div
                  key={task.id}
                  style={{
                    ...STYLES.card,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      backgroundColor: '#f3f4f6',
                      borderRadius: '1rem',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                  >
                    <IconComp style={{ color: task.color }} />
                  </div>
                  <div style={{ marginLeft: '16px', flexGrow: 1 }}>
                    <h3
                      style={{
                        fontSize: '1.125rem',
                        fontWeight: 'bold',
                        margin: 0,
                      }}
                    >
                      {task.name}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        margin: 0,
                        fontWeight: 'bold',
                      }}
                    >
                      {task.price} えん
                    </p>
                  </div>
                  {isPending ? (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        width: '64px',
                      }}
                    >
                      <Clock color="#9ca3af" size={24} />
                    </div>
                  ) : (
                    <button
                      onClick={() => handleDoTask(task)}
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '1rem',
                        backgroundColor: task.color,
                        color: 'white',
                        border: 'none',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Plus size={32} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* APPROVE */}
        {activeTab === 'approve' && (
          <div>
            <div style={STYLES.card}>
              <h2
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  margin: 0,
                }}
              >
                <CheckCircle color="#3b82f6" style={{ marginRight: '8px' }} />{' '}
                かくにんまち
              </h2>
            </div>
            {pendingRecords.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px 0',
                  color: '#9ca3af',
                  fontWeight: 'bold',
                }}
              >
                ありません
              </div>
            ) : (
              pendingRecords.map((r) => {
                const IconComp = ICON_MAP[r.icon] || Sparkles;
                return (
                  <div
                    key={r.id}
                    style={{
                      ...STYLES.card,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div
                        style={{
                          width: '48px',
                          height: '48px',
                          backgroundColor: '#f3f4f6',
                          borderRadius: '0.75rem',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          marginRight: '12px',
                        }}
                      >
                        <IconComp color={r.color} />
                      </div>
                      <p style={{ fontWeight: 'bold', margin: 0 }}>
                        {r.task_name}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleReject(r.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#9ca3af',
                          padding: '8px',
                        }}
                      >
                        <Trash2 />
                      </button>
                      <button
                        onClick={() => {
                          setApproveModalData(r);
                          setCommentInput('');
                          setSelectedStamp('💮');
                        }}
                        style={{
                          backgroundColor: '#eff6ff',
                          color: '#2563eb',
                          border: 'none',
                          padding: '8px 16px',
                          borderRadius: '0.5rem',
                          fontWeight: 'bold',
                        }}
                      >
                        かくにん
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* WALLET / BANK */}
        {activeTab === 'wallet' && (
          <div>
            <div
              style={{
                ...STYLES.card,
                textAlign: 'center',
                borderTop: '8px solid #3b82f6',
                backgroundColor: '#eff6ff',
              }}
            >
              <h2
                style={{
                  fontSize: '1rem',
                  color: '#1e3a8a',
                  margin: 0,
                  fontWeight: 'bold',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <PiggyBank size={20} style={{ marginRight: '8px' }} /> 今の
                ちょきんばこ
              </h2>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  margin: '12px 0',
                }}
              >
                <span
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 'bold',
                    color: '#1e3a8a',
                  }}
                >
                  {currentBankBalance}
                </span>
                <span
                  style={{
                    fontSize: '1.2rem',
                    fontWeight: 'bold',
                    color: '#1e3a8a',
                    marginLeft: '8px',
                    marginTop: '12px',
                  }}
                >
                  えん
                </span>
              </div>
              <button
                onClick={() => setIsSpendModalOpen(true)}
                style={{
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  width: '100%',
                  padding: '16px',
                  borderRadius: '1rem',
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)',
                }}
              >
                <ShoppingBag style={{ marginRight: '8px' }} /> お金をつかう
              </button>
            </div>

            <div style={{ ...STYLES.card, textAlign: 'center' }}>
              <h2
                style={{
                  fontSize: '0.875rem',
                  color: '#6b7280',
                  margin: 0,
                  fontWeight: 'bold',
                }}
              >
                かくにん済みのおこづかい（まだ受け取ってない）
              </h2>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  margin: '12px 0',
                }}
              >
                <Coins color="#eab308" size={24} />
                <span
                  style={{
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    marginLeft: '8px',
                  }}
                >
                  {currentUnsettledTotal} えん
                </span>
              </div>
              {approvedRecords.length > 0 ? (
                <SlideConfirm
                  onConfirm={handleSettle}
                  text="スライドして ちょきんばこ に入れる"
                  colorClass="#facc15"
                  activeColorClass="#eab308"
                />
              ) : (
                <p style={{ color: '#9ca3af', fontSize: '12px', margin: 0 }}>
                  すべて受け取り済みです
                </p>
              )}
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  ...STYLES.card,
                  flex: 1,
                  textAlign: 'center',
                  marginBottom: 0,
                  padding: '12px',
                }}
              >
                <p
                  style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: '0 0 4px 0',
                    fontWeight: 'bold',
                  }}
                >
                  今月（{currentMonth + 1}月）がんばった額
                </p>
                <p
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    margin: 0,
                    color: '#3b82f6',
                  }}
                >
                  {monthlyTotal} 円
                </p>
              </div>
              <div
                style={{
                  ...STYLES.card,
                  flex: 1,
                  textAlign: 'center',
                  marginBottom: 0,
                  padding: '12px',
                }}
              >
                <p
                  style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    margin: '0 0 4px 0',
                    fontWeight: 'bold',
                  }}
                >
                  今年（{currentYear}年）がんばった額
                </p>
                <p
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    margin: 0,
                    color: '#10b981',
                  }}
                >
                  {yearlyTotal} 円
                </p>
              </div>
            </div>

            <h3
              style={{
                fontSize: '1.125rem',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                margin: '24px 0 16px 0',
              }}
            >
              <Wallet color="#6366f1" style={{ marginRight: '8px' }} />{' '}
              おさいふの きろく
            </h3>
            <div style={{ ...STYLES.card, padding: 0, overflow: 'hidden' }}>
              {settlements.length === 0 ? (
                <div
                  style={{
                    padding: '24px',
                    textAlign: 'center',
                    color: '#9ca3af',
                    fontWeight: 'bold',
                  }}
                >
                  まだ記録がありません
                </div>
              ) : (
                settlements.map((s, index) => {
                  const isSpending = s.total_amount < 0;
                  return (
                    <div
                      key={s.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '16px',
                        borderBottom:
                          index !== settlements.length - 1
                            ? '1px solid #f3f4f6'
                            : 'none',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '12px',
                            color: '#9ca3af',
                            fontWeight: 'bold',
                            width: '36px',
                          }}
                        >
                          {formatDate(s.created_at)}
                        </span>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            backgroundColor: isSpending ? '#fee2e2' : '#dcfce7',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          {isSpending ? (
                            <ShoppingBag size={16} color="#ef4444" />
                          ) : (
                            <Coins size={16} color="#22c55e" />
                          )}
                        </div>
                        <span
                          style={{
                            fontWeight: 'bold',
                            color: '#374151',
                            fontSize: '14px',
                          }}
                        >
                          {s.period}
                        </span>
                      </div>
                      <span
                        style={{
                          fontWeight: 'bold',
                          fontSize: '1rem',
                          color: isSpending ? '#ef4444' : '#22c55e',
                        }}
                      >
                        {isSpending ? '' : '+'} {s.total_amount}円
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* ※ここからゴミ箱ボタンを撤去しました！ */}
            <h3
              style={{
                fontSize: '1.125rem',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                margin: '32px 0 16px 0',
              }}
            >
              <CalendarDays color="#9ca3af" style={{ marginRight: '8px' }} />{' '}
              おてつだいの めいさい
            </h3>
            <div style={{ ...STYLES.card, padding: 0, overflow: 'hidden' }}>
              {settledRecords.length === 0 ? (
                <div
                  style={{
                    padding: '24px',
                    textAlign: 'center',
                    color: '#9ca3af',
                    fontWeight: 'bold',
                  }}
                >
                  まだ記録がありません
                </div>
              ) : (
                settledRecords.map((r, index) => (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      borderBottom:
                        index !== settledRecords.length - 1
                          ? '1px solid #f3f4f6'
                          : 'none',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '12px',
                          color: '#9ca3af',
                          fontWeight: 'bold',
                          width: '36px',
                        }}
                      >
                        {formatDate(r.approved_at || r.created_at)}
                      </span>
                      <span style={{ fontSize: '16px' }}>{r.stamp}</span>
                      <span
                        style={{
                          fontWeight: 'bold',
                          color: '#6b7280',
                          fontSize: '14px',
                        }}
                      >
                        {r.task_name}
                      </span>
                    </div>
                    <span
                      style={{
                        fontWeight: 'bold',
                        color: '#9ca3af',
                        fontSize: '14px',
                      }}
                    >
                      {r.price}円
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SETTINGS (保護者モード) */}
        {activeTab === 'settings' && (
          <div>
            {!isSettingsUnlocked ? (
              <div
                style={{ ...STYLES.card, textAlign: 'center', padding: '32px' }}
              >
                <Lock
                  size={48}
                  color="#9ca3af"
                  style={{ margin: '0 auto 16px auto' }}
                />
                <h2
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 'bold',
                    margin: '0 0 8px 0',
                  }}
                >
                  保護者モード
                </h2>
                <div
                  style={{
                    fontSize: '2rem',
                    fontWeight: 'bold',
                    margin: '16px 0',
                    letterSpacing: '4px',
                  }}
                >
                  {mathProblem.question} = ?
                </div>
                <input
                  type="number"
                  value={adultCheckAnswer}
                  onChange={(e) => setAdultCheckAnswer(e.target.value)}
                  style={{
                    width: '120px',
                    textAlign: 'center',
                    fontSize: '1.5rem',
                    padding: '12px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.75rem',
                    marginBottom: '16px',
                  }}
                />
                {adultCheckError && (
                  <p style={{ color: 'red', fontSize: '14px' }}>
                    答えが違います
                  </p>
                )}
                <button
                  onClick={verifySettingsAdult}
                  style={{
                    backgroundColor: '#1f2937',
                    color: 'white',
                    padding: '16px',
                    borderRadius: '0.75rem',
                    fontWeight: 'bold',
                    border: 'none',
                    width: '100%',
                    cursor: 'pointer',
                  }}
                >
                  確認して進む
                </button>
              </div>
            ) : (
              <div>
                <div
                  style={{
                    ...STYLES.card,
                    backgroundColor: '#eff6ff',
                    border: '2px solid #bfdbfe',
                  }}
                >
                  <h2
                    style={{
                      fontSize: '1.125rem',
                      fontWeight: 'bold',
                      margin: '0 0 16px 0',
                      color: '#1e3a8a',
                    }}
                  >
                    ✨ 新しいお手伝いを作る
                  </h2>
                  <input
                    type="text"
                    placeholder="お手伝いのなまえ"
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    style={STYLES.input}
                  />
                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <label
                        style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          fontWeight: 'bold',
                        }}
                      >
                        金額（えん）
                      </label>
                      <input
                        type="number"
                        value={newTaskPrice}
                        onChange={(e) =>
                          setNewTaskPrice(Number(e.target.value))
                        }
                        style={STYLES.input}
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label
                        style={{
                          fontSize: '12px',
                          color: '#6b7280',
                          fontWeight: 'bold',
                        }}
                      >
                        アイコン
                      </label>
                      <select
                        value={newTaskIcon}
                        onChange={(e) => setNewTaskIcon(e.target.value)}
                        style={STYLES.input}
                      >
                        {AVAILABLE_ICONS.map((icon) => (
                          <option key={icon} value={icon}>
                            {icon}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={handleAddTask}
                    style={{
                      width: '100%',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      padding: '12px',
                      borderRadius: '0.5rem',
                      fontWeight: 'bold',
                      border: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    追加する
                  </button>
                </div>

                <div style={STYLES.card}>
                  <h2
                    style={{
                      fontSize: '1.125rem',
                      fontWeight: 'bold',
                      margin: '0 0 16px 0',
                    }}
                  >
                    🗑 お手伝いの整理
                  </h2>
                  {tasks.map((t) => (
                    <div
                      key={t.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px',
                        borderBottom: '1px solid #e5e7eb',
                      }}
                    >
                      <span>
                        {t.name} ({t.price}円)
                      </span>
                      <button
                        onClick={() => handleDeleteTask(t.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* ★ 記録の取り消しパネル（保護者専用） ★ */}
                <div
                  style={{
                    ...STYLES.card,
                    border: '2px solid #fecaca',
                    backgroundColor: '#fef2f2',
                  }}
                >
                  <h2
                    style={{
                      fontSize: '1.125rem',
                      fontWeight: 'bold',
                      margin: '0 0 8px 0',
                      color: '#b91c1c',
                    }}
                  >
                    ⚠️ 記録の取り消し（間違えた時用）
                  </h2>
                  <p
                    style={{
                      fontSize: '12px',
                      color: '#991b1b',
                      marginBottom: '16px',
                    }}
                  >
                    テストデータや、間違って登録した記録を削除できます。
                  </p>

                  <h3
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: '#7f1d1d',
                    }}
                  >
                    ▶ おさいふの履歴
                  </h3>
                  <div
                    style={{
                      maxHeight: '150px',
                      overflowY: 'auto',
                      marginBottom: '16px',
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      padding: '8px',
                    }}
                  >
                    {settlements.map((s) => (
                      <div
                        key={s.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px',
                          borderBottom: '1px solid #f3f4f6',
                        }}
                      >
                        <span style={{ fontSize: '12px' }}>
                          {formatDate(s.created_at)} {s.period} (
                          {s.total_amount}円)
                        </span>
                        <button
                          onClick={() => handleDeleteSettlement(s.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <h3
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      color: '#7f1d1d',
                    }}
                  >
                    ▶ お手伝い明細
                  </h3>
                  <div
                    style={{
                      maxHeight: '150px',
                      overflowY: 'auto',
                      backgroundColor: 'white',
                      borderRadius: '8px',
                      padding: '8px',
                    }}
                  >
                    {settledRecords.map((r) => (
                      <div
                        key={r.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px',
                          borderBottom: '1px solid #f3f4f6',
                        }}
                      >
                        <span style={{ fontSize: '12px' }}>
                          {formatDate(r.created_at)} {r.task_name} ({r.price}円)
                        </span>
                        <button
                          onClick={() => handleDeleteRecord(r.id)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 承認モーダル */}
      {approveModalData && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '16px',
          }}
        >
          <div style={{ ...STYLES.card, width: '100%', maxWidth: '320px' }}>
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: 'bold',
                textAlign: 'center',
                margin: '0 0 16px 0',
              }}
            >
              「{approveModalData.task_name}」を承認
            </h2>
            <textarea
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="ひとこと（任意）"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                height: '60px',
                padding: '12px',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                marginBottom: '16px',
                resize: 'none',
                fontFamily: 'inherit',
              }}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '24px',
                padding: '0 8px',
              }}
            >
              {STAMPS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedStamp(s)}
                  style={{
                    fontSize: '24px',
                    background: selectedStamp === s ? '#fef08a' : 'none',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '4px',
                    cursor: 'pointer',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <SlideConfirm onConfirm={handleApprove} text="スライドして 承認" />
            <button
              onClick={() => setApproveModalData(null)}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '16px',
                backgroundColor: '#f3f4f6',
                color: '#4b5563',
                border: 'none',
                borderRadius: '0.75rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              あとで
            </button>
          </div>
        </div>
      )}

      {/* お金をつかうモーダル */}
      {isSpendModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '16px',
          }}
        >
          <div
            style={{
              ...STYLES.card,
              width: '100%',
              maxWidth: '320px',
              padding: '24px',
            }}
          >
            <h2
              style={{
                fontSize: '1.25rem',
                fontWeight: 'bold',
                textAlign: 'center',
                margin: '0 0 16px 0',
                color: '#1e3a8a',
              }}
            >
              🛍 お金をつかう
            </h2>
            <label
              style={{ fontSize: '14px', fontWeight: 'bold', color: '#4b5563' }}
            >
              いくら つかう？
            </label>
            <input
              type="number"
              value={spendAmount}
              onChange={(e) => setSpendAmount(Number(e.target.value))}
              placeholder="例：150"
              style={{
                ...STYLES.input,
                fontSize: '1.5rem',
                textAlign: 'center',
                padding: '16px',
              }}
            />
            <label
              style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: '#4b5563',
                marginTop: '8px',
              }}
            >
              何に つかった？
            </label>
            <input
              type="text"
              value={spendMemo}
              onChange={(e) => setSpendMemo(e.target.value)}
              placeholder="例：おかし、ガチャガチャ"
              style={STYLES.input}
            />
            <button
              onClick={handleSpendMoney}
              style={{
                width: '100%',
                padding: '16px',
                marginTop: '16px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '1rem',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              つかう！
            </button>
            <button
              onClick={() => {
                setIsSpendModalOpen(false);
                setSpendAmount('');
                setSpendMemo('');
              }}
              style={{
                width: '100%',
                padding: '12px',
                marginTop: '12px',
                backgroundColor: 'transparent',
                color: '#6b7280',
                border: 'none',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              やめる
            </button>
          </div>
        </div>
      )}

      {/* BOTTOM NAV */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'white',
          borderTop: '1px solid #e5e7eb',
          display: 'flex',
          justifyContent: 'space-around',
          padding: '8px',
          zIndex: 40,
        }}
      >
        <button
          onClick={() => handleTabChange('home')}
          style={{
            ...STYLES.navBtn,
            color: activeTab === 'home' ? '#3b82f6' : '#9ca3af',
          }}
        >
          <Home size={24} />
          <span
            style={{ fontSize: '10px', marginTop: '4px', fontWeight: 'bold' }}
          >
            ホーム
          </span>
        </button>
        <button
          onClick={() => handleTabChange('approve')}
          style={{
            ...STYLES.navBtn,
            color: activeTab === 'approve' ? '#10b981' : '#9ca3af',
            position: 'relative',
          }}
        >
          <CheckCircle size={24} />
          {pendingRecords.length > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '0px',
                right: '8px',
                background: 'red',
                color: 'white',
                fontSize: '10px',
                fontWeight: 'bold',
                padding: '2px 5px',
                borderRadius: '10px',
              }}
            >
              {pendingRecords.length}
            </span>
          )}
          <span
            style={{ fontSize: '10px', marginTop: '4px', fontWeight: 'bold' }}
          >
            かくにん
          </span>
        </button>
        <button
          onClick={() => handleTabChange('wallet')}
          style={{
            ...STYLES.navBtn,
            color: activeTab === 'wallet' ? '#eab308' : '#9ca3af',
          }}
        >
          <Wallet size={24} />
          <span
            style={{ fontSize: '10px', marginTop: '4px', fontWeight: 'bold' }}
          >
            おさいふ
          </span>
        </button>
        <button
          onClick={() => handleTabChange('settings')}
          style={{
            ...STYLES.navBtn,
            color: activeTab === 'settings' ? '#374151' : '#9ca3af',
          }}
        >
          <Settings size={24} />
          <span
            style={{ fontSize: '10px', marginTop: '4px', fontWeight: 'bold' }}
          >
            せってい
          </span>
        </button>
      </nav>
    </div>
  );
}
