/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Filter, Download, Eye, CheckCircle, XCircle, Clock, MoreVertical, GraduationCap } from 'lucide-react';
import { EnrollmentApplication, ApplicationStatus } from '../types';

interface AdminDashboardProps {
  applications: EnrollmentApplication[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
  onLogout: () => void;
}

export default function AdminDashboard({ applications, onUpdateStatus, onLogout }: AdminDashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All');

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.studentInfo.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.studentInfo.personalId.includes(searchTerm);
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: ApplicationStatus) => {
    switch (status) {
      case ApplicationStatus.APPROVED: return 'bg-green-100 text-green-700 border-green-200';
      case ApplicationStatus.REJECTED: return 'bg-red-100 text-red-700 border-red-200';
      case ApplicationStatus.PENDING: return 'bg-amber-100 text-amber-700 border-amber-200';
      case ApplicationStatus.INCOMPLETE: return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status: ApplicationStatus) => {
    switch (status) {
      case ApplicationStatus.APPROVED: return <CheckCircle className="w-4 h-4" />;
      case ApplicationStatus.REJECTED: return <XCircle className="w-4 h-4" />;
      case ApplicationStatus.PENDING: return <Clock className="w-4 h-4" />;
      case ApplicationStatus.INCOMPLETE: return <Clock className="w-4 h-4" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar / Header */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-serif font-medium text-lg leading-none">Quản trị Tuyển sinh</h1>
            <p className="text-xs text-slate-500 mt-1">TH Đồng Phú A</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          Đăng xuất
        </button>
      </nav>

      <main className="max-w-7xl mx-auto p-6 md:p-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Tổng hồ sơ', value: applications.length, color: 'blue' },
            { label: 'Chờ duyệt', value: applications.filter(a => a.status === ApplicationStatus.PENDING).length, color: 'amber' },
            { label: 'Đã duyệt', value: applications.filter(a => a.status === ApplicationStatus.APPROVED).length, color: 'green' },
            { label: 'Cần bổ sung', value: applications.filter(a => a.status === ApplicationStatus.INCOMPLETE).length, color: 'blue' }
          ].map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-sm text-slate-500 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên hoặc mã định danh..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value as any)}
                className="bg-transparent border-none outline-none text-sm font-medium"
              >
                <option value="All">Tất cả trạng thái</option>
                {Object.values(ApplicationStatus).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors">
              <Download className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Học sinh</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Phụ huynh</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ngày nộp</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.length > 0 ? filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-sm">
                          {app.studentInfo.fullName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{app.studentInfo.fullName}</p>
                          <p className="text-xs text-slate-500">ID: {app.studentInfo.personalId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-slate-700">{app.parentInfo.fatherName || app.parentInfo.motherName}</p>
                      <p className="text-xs text-slate-500">{app.parentInfo.fatherPhone || app.parentInfo.motherPhone}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(app.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                        {getStatusIcon(app.status)}
                        {app.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                          <Eye className="w-5 h-5" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      Không tìm thấy hồ sơ nào phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
