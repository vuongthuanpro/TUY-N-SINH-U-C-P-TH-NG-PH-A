/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, FileText, CheckCircle, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';

interface LandingPageProps {
  onStartEnrollment: () => void;
  onViewStatus: () => void;
}

export default function LandingPage({ onStartEnrollment, onViewStatus }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <header className="relative h-[60vh] flex items-center justify-center overflow-hidden bg-slate-900">
        <div className="absolute inset-0 opacity-40">
          <img 
            src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=2000" 
            alt="School background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20">
                <GraduationCap className="w-12 h-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-medium text-white mb-6 tracking-tight">
              Trường Tiểu học Đồng Phú A
            </h1>
            <p className="text-xl text-slate-200 mb-10 font-light max-w-2xl mx-auto">
              Chào mừng quý phụ huynh đến với hệ thống tuyển sinh trực tuyến lớp 1 năm học 2026 - 2027.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={onStartEnrollment}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
              >
                Đăng ký ngay <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={onViewStatus}
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/30 rounded-full font-medium transition-all"
              >
                Tra cứu hồ sơ
              </button>
            </div>
          </motion.div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-serif font-medium mb-4">Quy trình tuyển sinh</h2>
          <div className="w-20 h-1 bg-blue-600 mx-auto rounded-full"></div>
        </div>

        <div className="grid md:grid-cols-3 gap-12">
          {[
            {
              icon: <FileText className="w-8 h-8 text-blue-600" />,
              title: "1. Nhập thông tin",
              desc: "Phụ huynh điền đầy đủ thông tin học sinh và thông tin liên hệ của cha mẹ."
            },
            {
              icon: <ArrowRight className="w-8 h-8 text-blue-600" />,
              title: "2. Tải hồ sơ",
              desc: "Đính kèm các giấy tờ cần thiết như giấy khai sinh, ảnh thẻ, xác nhận cư trú."
            },
            {
              icon: <CheckCircle className="w-8 h-8 text-blue-600" />,
              title: "3. Hoàn tất",
              desc: "Nhận mã hồ sơ và theo dõi trạng thái xét duyệt trực tuyến."
            }
          ].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.2 }}
              className="p-8 rounded-3xl bg-slate-50 border border-slate-100 text-center"
            >
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6">
                {step.icon}
              </div>
              <h3 className="text-xl font-medium mb-3">{step.title}</h3>
              <p className="text-slate-600 leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Contact Info */}
      <footer className="bg-slate-50 border-t border-slate-200 py-16 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-serif font-medium">Tiểu học Đồng Phú A</span>
            </div>
            <p className="text-slate-600 mb-8 max-w-md">
              Cam kết mang đến môi trường giáo dục chất lượng, thân thiện và sáng tạo cho thế hệ tương lai.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-600">
                <MapPin className="w-5 h-5 text-blue-600" />
                <span>Ấp Phú Mỹ 2, xã An Bình, tỉnh Vĩnh Long</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Phone className="w-5 h-5 text-blue-600" />
                <span>0232 3822 123</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Mail className="w-5 h-5 text-blue-600" />
                <span>thdongphua.lh@vinhlong.edu.vn</span>
              </div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <h4 className="text-lg font-medium mb-4">Thông báo mới nhất</h4>
            <ul className="space-y-4">
              <li className="flex gap-4 pb-4 border-bottom border-slate-100">
                <div className="text-blue-600 font-bold">15/04</div>
                <div className="text-slate-600">Bắt đầu nhận hồ sơ trực tuyến đợt 1</div>
              </li>
              <li className="flex gap-4 pb-4 border-bottom border-slate-100">
                <div className="text-blue-600 font-bold">20/05</div>
                <div className="text-slate-600">Hướng dẫn chuẩn bị hồ sơ nhập học</div>
              </li>
              <li className="flex gap-4">
                <div className="text-blue-600 font-bold">01/06</div>
                <div className="text-slate-600">Công bố danh sách trúng tuyển đợt 1</div>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-200 text-center text-slate-500 text-sm">
          &copy; 2026 Trường Tiểu học Đồng Phú A. Tất cả quyền được bảo lưu.
        </div>
      </footer>
    </div>
  );
}
