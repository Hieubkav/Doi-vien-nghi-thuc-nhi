'use client';

import React, { useState } from 'react';
import { useGame, STAGES, BADGES } from '@/context/GameContext';
import { StageSuccessModal } from './StageSuccessModal';
import { Check, AlertCircle } from 'lucide-react';

interface Position {
  x: number; // 0-7 (tương ứng toạ độ ô lưới)
  y: number; // 0-7
}

interface Student {
  id: string;
  name: string;
  currentPos: Position | null; // vị trí hiện tại trên lưới (nếu chưa đặt thì null)
}

interface Stage4Question {
  id: number;
  name: string;
  description: string;
  targetPositions: Position[]; // Các vị trí đích đúng
}

const SHAPE_QUESTIONS: Stage4Question[] = [
  {
    id: 1,
    name: 'Đội hình Hàng dọc',
    description: 'Xếp một hàng dọc thẳng đứng gồm 5 đội viên ở trung tâm sân trường.',
    targetPositions: [
      { x: 4, y: 1 },
      { x: 4, y: 2 },
      { x: 4, y: 3 },
      { x: 4, y: 4 },
      { x: 4, y: 5 }
    ]
  },
  {
    id: 2,
    name: 'Đội hình Chữ U',
    description: 'Xếp đội hình chữ U gồm 7 đội viên phục vụ sinh hoạt chi đội.',
    targetPositions: [
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 4 },
      { x: 4, y: 4 },
      { x: 5, y: 3 },
      { x: 5, y: 2 }
    ]
  },
  {
    id: 3,
    name: 'Đội hình Vòng tròn',
    description: 'Xếp đội hình vòng tròn gồm 8 đội viên tham gia trò chơi tập thể.',
    targetPositions: [
      { x: 3, y: 1 },
      { x: 4, y: 1 },
      { x: 5, y: 2 },
      { x: 5, y: 3 },
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 3 },
      { x: 2, y: 2 }
    ]
  }
];

export const DoiHinhGame: React.FC = () => {
  const { completeStage, goToStage } = useGame();
  const [currentIdx, setCurrentIdx] = useState(0);
  const question = SHAPE_QUESTIONS[currentIdx];

  // Trạng thái các bạn học sinh
  const [students, setStudents] = useState<Student[]>(
    Array.from({ length: question.targetPositions.length }, (_, i) => ({
      id: `student_${i}`,
      name: `Bạn ${i + 1}`,
      currentPos: null
    }))
  );

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  
  const [tryCount, setTryCount] = useState(1);
  const [feedback, setFeedback] = useState('');
  const [showModal, setShowModal] = useState(false);

  const activeStage = STAGES.find(s => s.id === 'stage4')!;
  const badge = BADGES[activeStage.badgeId];

  // Kiểm tra xem vị trí đích này đã có học sinh đứng chưa
  const getStudentAtPos = (x: number, y: number) => {
    return students.find(s => s.currentPos?.x === x && s.currentPos?.y === y);
  };

  // Nhấp vào một học sinh ở khay dưới để chọn
  const handleSelectStudent = (studentId: string) => {
    setSelectedStudentId(studentId);
    setFeedback('');
  };

  // Nhấp vào ô lưới để đặt học sinh đã chọn vào
  const handleCellClick = (x: number, y: number) => {
    if (!selectedStudentId) {
      // Nếu không chọn học sinh nào nhưng nhấn vào ô có học sinh -> gỡ học sinh đó ra
      const studentAtPos = getStudentAtPos(x, y);
      if (studentAtPos) {
        setStudents(
          students.map(s => (s.id === studentAtPos.id ? { ...s, currentPos: null } : s))
        );
      }
      return;
    }

    // Nếu nhấp vào ô đã có học sinh đứng -> hoán đổi hoặc báo lỗi
    const studentAtPos = getStudentAtPos(x, y);
    if (studentAtPos) {
      return;
    }

    // Đặt học sinh đã chọn vào ô lưới
    setStudents(
      students.map(s =>
        s.id === selectedStudentId ? { ...s, currentPos: { x, y } } : s
      )
    );
    setSelectedStudentId(null); // Bỏ chọn
    setFeedback('');
  };

  // Kiểm tra đội hình
  const handleCheckFormation = () => {
    // Kiểm tra xem đã đặt hết học sinh lên lưới chưa
    const placedAll = students.every(s => s.currentPos !== null);
    if (!placedAll) {
      setFeedback('Vui lòng xếp tất cả các bạn đội viên vào các ô đích mờ nhé!');
      return;
    }

    // Kiểm tra xem từng vị trí đã đặt có khớp với danh sách vị trí đích không
    // Vì học sinh nào đứng vị trí nào cũng được, chỉ cần khớp tập hợp toạ độ
    let isCorrect = true;
    const targets = question.targetPositions;

    for (const student of students) {
      const pos = student.currentPos!;
      const isTargetMatched = targets.some(t => t.x === pos.x && t.y === pos.y);
      if (!isTargetMatched) {
        isCorrect = false;
        break;
      }
    }

    if (isCorrect) {
      setFeedback('Tuyệt vời! Bạn đã xếp đội hình hoàn toàn chính xác.');
      setTimeout(() => {
        handleNextQuestion();
      }, 1500);
    } else {
      setFeedback('Chưa đúng! Có một số bạn đội viên đang đứng sai vị trí.');
      setTryCount(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setFeedback('');
    setSelectedStudentId(null);
    if (currentIdx < SHAPE_QUESTIONS.length - 1) {
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      // Tạo danh sách học sinh mới phù hợp với số lượng vị trí đích
      const nextQuestion = SHAPE_QUESTIONS[nextIdx];
      setStudents(
        Array.from({ length: nextQuestion.targetPositions.length }, (_, i) => ({
          id: `student_${i}`,
          name: `Bạn ${i + 1}`,
          currentPos: null
        }))
      );
    } else {
      // Hoàn tất màn chơi
      const stars = tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1;
      completeStage('stage4', stars);
      setShowModal(true);
    }
  };

  return (
    <div className="w-full max-w-4xl bg-card border border-border/40 rounded-3xl apple-shadow p-4 sm:p-8 flex flex-col justify-between min-h-[auto]">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/30 pb-4">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center">
            Trạm 4: Xếp Đội Hình Thật Chuẩn
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Cách chơi: Bấm chọn một bạn đội viên ở dưới, sau đó nhấp vào ô đích mờ (khung đứt đỏ) trên lưới để xếp đội hình.
          </p>
        </div>
        <div className="mt-2 sm:mt-0 px-3 py-1 bg-emerald-600/10 text-emerald-600 rounded-full text-xs font-semibold self-start sm:self-center">
          Huy hiệu nhận được: Đoàn kết
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row items-center justify-around gap-6">
        {/* LƯỚI TỌA ĐỘ SÂN TRƯỜNG */}
        <div className="flex flex-col items-center">
          <div className="text-xs font-bold text-muted-foreground mb-2">
            {question.name}: {question.description}
          </div>
          
          {/* Lưới 7x6 đại diện cho sân trường */}
          <div className="grid grid-cols-7 gap-0.5 sm:gap-1 bg-emerald-700/15 p-1 sm:p-2 rounded-2xl border border-emerald-700/20 max-w-full">
            {Array.from({ length: 6 }, (_, y) => (
              <div key={y} className="contents">
                {Array.from({ length: 7 }, (_, x) => {
                  // Kiểm tra ô này có phải là vị trí đích đúng không
                  const isTarget = question.targetPositions.some(p => p.x === x && p.y === y);
                  const student = getStudentAtPos(x, y);

                  return (
                    <div
                      key={`${x}-${y}`}
                      onClick={() => handleCellClick(x, y)}
                      className={`w-8 h-8 xs:w-9 xs:h-9 sm:w-11 sm:h-11 md:w-12 md:h-12 rounded-lg sm:rounded-xl flex items-center justify-center cursor-pointer transition-all duration-200 relative ${
                        student
                          ? 'bg-red-flag text-white font-extrabold shadow-md transform scale-95'
                          : isTarget
                          ? 'border-2 border-dashed border-red-500/40 bg-red-500/5 hover:border-red-500/70'
                          : 'bg-card/40 border border-border/20 hover:bg-secondary/40'
                      }`}
                    >
                      {student ? (
                        /* Đội viên hoạt hình thu nhỏ */
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-orange-200 border border-slate-700 flex items-center justify-center text-[7px] sm:text-[8px] font-black text-slate-800">
                            ☺
                          </div>
                          <span className="text-[6px] sm:text-[7px] font-bold uppercase tracking-tighter mt-0.5 leading-none">{student.name}</span>
                        </div>
                      ) : (
                        isTarget && <span className="text-[6px] sm:text-[8px] font-bold text-red-500/60">Đích</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* KHAY HỌC SINH CHƯA XẾP */}
        <div className="w-full max-w-sm bg-secondary/30 p-4 rounded-2xl border border-border/30">
          <h3 className="text-xs font-bold text-primary mb-3">Danh sách Đội viên cần xếp hàng:</h3>
          
          <div className="flex flex-wrap gap-1.5 sm:gap-2.5 mb-4">
            {students.map((student) => {
              const isPlaced = student.currentPos !== null;
              const isSelected = student.id === selectedStudentId;
              
              return (
                <button
                  key={student.id}
                  onClick={() => !isPlaced && handleSelectStudent(student.id)}
                  className={`apple-button px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl border text-[10px] sm:text-xs font-bold flex items-center space-x-1.5 cursor-pointer ${
                    isPlaced
                      ? 'bg-secondary/40 border-border/20 text-muted-foreground cursor-not-allowed opacity-50'
                      : isSelected
                      ? 'bg-red-flag text-white border-transparent ring-2 ring-red-500/45 scale-103'
                      : 'bg-card border-border/60 hover:border-primary text-primary'
                  }`}
                  disabled={isPlaced}
                >
                  <div className="w-3 h-3 rounded-full bg-orange-200 border border-slate-700 flex items-center justify-center text-[7px]">
                    ☺
                  </div>
                  <span>{student.name}</span>
                  {isPlaced && <span className="text-[8px] text-emerald-600 font-bold ml-1">(Đã xếp)</span>}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] text-muted-foreground leading-relaxed bg-card p-3 rounded-xl border border-border/20">
            <strong>Mẹo:</strong> Chọn một bạn đội viên (nút sẽ đổi sang màu đỏ), sau đó nhấn vào ô đứt đỏ tương ứng trên lưới. Nếu muốn gỡ bạn đã xếp ra, hãy bấm trực tiếp vào bạn đó trên ô lưới.
          </div>
        </div>
      </div>

      {/* FOOTER ĐIỀU HƯỚNG */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-border/30 pt-4 mt-6">
        <div className="mb-3 sm:mb-0">
          {feedback && (
            <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
              feedback.includes('Tuyệt vời')
                ? 'bg-emerald-600/10 text-emerald-600'
                : 'bg-destructive/10 text-destructive'
            }`}>
              {feedback.includes('Tuyệt vời') ? <Check className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <span>{feedback}</span>
            </div>
          )}
        </div>

        <div className="flex space-x-3 w-full sm:w-auto">
          <button
            onClick={() => {
              setStudents(students.map(s => ({ ...s, currentPos: null })));
              setSelectedStudentId(null);
              setFeedback('');
            }}
            className="apple-button flex-1 sm:flex-initial px-5 py-2.5 bg-secondary text-primary font-semibold rounded-xl text-sm border border-border/40 cursor-pointer"
          >
            Xếp lại từ đầu
          </button>
          <button
            onClick={handleCheckFormation}
            className="apple-button flex-1 sm:flex-initial px-6 py-2.5 bg-primary text-primary-foreground hover:opacity-90 font-semibold rounded-xl text-sm apple-shadow cursor-pointer"
          >
            Kiểm tra Đội hình
          </button>
        </div>
      </div>

      {/* SUCCESS MODAL */}
      <StageSuccessModal
        isOpen={showModal}
        stars={tryCount === 1 ? 3 : tryCount === 2 ? 2 : 1}
        stageName={activeStage.name}
        badgeName={badge.name}
        badgeDescription={badge.description}
        badgeIcon={badge.icon}
        badgeColor={badge.color}
        onNext={() => {
          setShowModal(false);
          goToStage(0);
        }}
      />
    </div>
  );
};
