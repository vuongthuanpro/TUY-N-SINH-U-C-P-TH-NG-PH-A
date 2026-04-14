/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Upload, Check, AlertCircle, FileText, User, Users, ShieldCheck, Loader2 } from 'lucide-react';
import { Gender, StudentInfo, ParentInfo, DocumentUpload } from '../types';

import { storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface EnrollmentFormProps {
  onCancel: () => void;
  onSubmit: (data: any) => void;
}

export default function EnrollmentForm({ onCancel, onSubmit }: EnrollmentFormProps) {
  const [step, setStep] = useState(1);
  const [studentInfo, setStudentInfo] = useState<StudentInfo>({
    fullName: '',
    birthDate: '',
    gender: Gender.MALE,
    birthPlace: '',
    ethnicity: '',
    personalId: '',
  });

  const [parentInfo, setParentInfo] = useState<ParentInfo>({
    fatherName: '',
    fatherPhone: '',
    motherName: '',
    motherPhone: '',
    address: '',
  });

  const [documents, setDocuments] = useState<DocumentUpload[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingType, setUploadingType] = useState<string | null>(null);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingType(type);
    try {
      const storageRef = ref(storage, `enrollments/${studentInfo.personalId || 'temp'}/${type}_${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      const newDoc: DocumentUpload = {
        type,
        name: file.name,
        url,
      };
      setDocuments(prev => [...prev.filter(d => d.type !== type), newDoc]);
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Lỗi khi tải tệp lên. Vui lòng thử lại.");
    } finally {
      setUploadingType(null);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex justify-between items-center mb-12 max-w-2xl mx-auto">
      {[
        { icon: <User className="w-5 h-5" />, label: "Học sinh" },
        { icon: <Users className="w-5 h-5" />, label: "Phụ huynh" },
        { icon: <ShieldCheck className="w-5 h-5" />, label: "Hồ sơ" },
        { icon: <Check className="w-5 h-5" />, label: "Hoàn tất" }
      ].map((item, i) => (
        <div key={i} className="flex flex-col items-center relative flex-1">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-colors ${
            step > i + 1 ? 'bg-green-500 text-white' : 
            step === i + 1 ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 
            'bg-slate-100 text-slate-400'
          }`}>
            {step > i + 1 ? <Check className="w-5 h-5" /> : item.icon}
          </div>
          <span className={`text-xs mt-2 font-medium ${step === i + 1 ? 'text-blue-600' : 'text-slate-400'}`}>
            {item.label}
          </span>
          {i < 3 && (
            <div className={`absolute top-5 left-[50%] w-full h-[2px] -z-0 ${
              step > i + 1 ? 'bg-green-500' : 'bg-slate-100'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          <div className="p-8 md:p-12">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-serif font-medium">Đăng ký tuyển sinh</h2>
              <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition-colors">
                Hủy bỏ
              </button>
            </div>

            {renderStepIndicator()}

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Họ và tên học sinh</label>
                      <input
                        type="text"
                        value={studentInfo.fullName}
                        onChange={e => setStudentInfo({ ...studentInfo, fullName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Nguyễn Văn A"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Ngày sinh</label>
                      <input
                        type="date"
                        value={studentInfo.birthDate}
                        onChange={e => setStudentInfo({ ...studentInfo, birthDate: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Giới tính</label>
                      <select
                        value={studentInfo.gender}
                        onChange={e => setStudentInfo({ ...studentInfo, gender: e.target.value as Gender })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      >
                        <option value={Gender.MALE}>Nam</option>
                        <option value={Gender.FEMALE}>Nữ</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Mã định danh cá nhân</label>
                      <input
                        type="text"
                        value={studentInfo.personalId}
                        onChange={e => setStudentInfo({ ...studentInfo, personalId: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Số CCCD hoặc mã định danh"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Nơi sinh</label>
                      <input
                        type="text"
                        value={studentInfo.birthPlace}
                        onChange={e => setStudentInfo({ ...studentInfo, birthPlace: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Tỉnh/Thành phố"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Dân tộc</label>
                      <input
                        type="text"
                        value={studentInfo.ethnicity}
                        onChange={e => setStudentInfo({ ...studentInfo, ethnicity: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                        placeholder="Kinh, Tày, Nùng..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Họ tên cha</label>
                      <input
                        type="text"
                        value={parentInfo.fatherName}
                        onChange={e => setParentInfo({ ...parentInfo, fatherName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Số điện thoại cha</label>
                      <input
                        type="tel"
                        value={parentInfo.fatherPhone}
                        onChange={e => setParentInfo({ ...parentInfo, fatherPhone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Họ tên mẹ</label>
                      <input
                        type="text"
                        value={parentInfo.motherName}
                        onChange={e => setParentInfo({ ...parentInfo, motherName: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Số điện thoại mẹ</label>
                      <input
                        type="tel"
                        value={parentInfo.motherPhone}
                        onChange={e => setParentInfo({ ...parentInfo, motherPhone: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-medium text-slate-700">Địa chỉ thường trú</label>
                      <textarea
                        value={parentInfo.address}
                        onChange={e => setParentInfo({ ...parentInfo, address: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all h-24 resize-none"
                        placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="grid gap-6">
                    {[
                      { id: 'birth_cert', label: 'Giấy khai sinh (bản sao)', required: true },
                      { id: 'residency', label: 'Xác nhận cư trú (CT07/CT08)', required: true },
                      { id: 'photo', label: 'Ảnh thẻ học sinh (4x6)', required: true },
                      { id: 'health', label: 'Hồ sơ sức khỏe/Sổ tiêm chủng', required: false }
                    ].map((doc) => (
                      <div key={doc.id} className="p-6 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors bg-slate-50/50">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-white rounded-xl shadow-sm">
                              <FileText className="w-6 h-6 text-slate-400" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{doc.label}</p>
                              <p className="text-xs text-slate-500">Định dạng: JPG, PNG, PDF (Tối đa 10MB)</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            {documents.find(d => d.type === doc.id) ? (
                              <div className="flex items-center gap-2 text-green-600 bg-green-50 px-3 py-1.5 rounded-full text-sm font-medium">
                                <Check className="w-4 h-4" /> Đã tải lên
                              </div>
                            ) : (
                              <label className={`cursor-pointer px-4 py-2 bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${uploadingType === doc.id ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                {uploadingType === doc.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Upload className="w-4 h-4" />
                                )}
                                {uploadingType === doc.id ? 'Đang tải...' : 'Chọn tệp'}
                                <input
                                  type="file"
                                  className="hidden"
                                  disabled={uploadingType === doc.id}
                                  onChange={e => handleFileUpload(e, doc.id)}
                                  accept=".jpg,.jpeg,.png,.pdf"
                                />
                              </label>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex gap-4">
                    <AlertCircle className="w-6 h-6 text-blue-600 shrink-0" />
                    <div>
                      <p className="font-medium text-blue-900">Kiểm tra lại thông tin</p>
                      <p className="text-sm text-blue-700">Vui lòng rà soát kỹ các thông tin đã nhập trước khi nhấn "Gửi hồ sơ". Sau khi gửi, bạn sẽ không thể tự chỉnh sửa.</p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="font-medium text-slate-900 border-b pb-2">Thông tin học sinh</h3>
                      <div className="space-y-2 text-sm">
                        <p><span className="text-slate-500">Họ tên:</span> {studentInfo.fullName}</p>
                        <p><span className="text-slate-500">Ngày sinh:</span> {studentInfo.birthDate}</p>
                        <p><span className="text-slate-500">Giới tính:</span> {studentInfo.gender}</p>
                        <p><span className="text-slate-500">Mã định danh:</span> {studentInfo.personalId}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="font-medium text-slate-900 border-b pb-2">Thông tin phụ huynh</h3>
                      <div className="space-y-2 text-sm">
                        <p><span className="text-slate-500">Cha:</span> {parentInfo.fatherName} ({parentInfo.fatherPhone})</p>
                        <p><span className="text-slate-500">Mẹ:</span> {parentInfo.motherName} ({parentInfo.motherPhone})</p>
                        <p><span className="text-slate-500">Địa chỉ:</span> {parentInfo.address}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-12 flex justify-between">
              {step > 1 ? (
                <button
                  onClick={prevStep}
                  className="px-6 py-3 text-slate-600 hover:text-slate-900 font-medium transition-all flex items-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" /> Quay lại
                </button>
              ) : (
                <div></div>
              )}

              {step < 4 ? (
                <button
                  onClick={nextStep}
                  disabled={step === 1 && !studentInfo.fullName}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg shadow-blue-200"
                >
                  Tiếp theo <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => onSubmit({ studentInfo, parentInfo, documents })}
                  disabled={isSubmitting}
                  className="px-10 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg shadow-green-200"
                >
                  {isSubmitting ? 'Đang gửi...' : 'Gửi hồ sơ'} <Check className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
