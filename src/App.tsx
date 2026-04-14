/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import EnrollmentForm from './components/EnrollmentForm';
import AdminDashboard from './components/AdminDashboard';
import { EnrollmentApplication, ApplicationStatus, Gender } from './types';
import { Search, X, CheckCircle, Clock, Loader2, GraduationCap } from 'lucide-react';
import { db, auth } from './firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  getDoc,
  getDocs,
  where
} from 'firebase/firestore';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';

type View = 'landing' | 'enroll' | 'status' | 'admin';

export default function App() {
  const [view, setView] = useState<View>('landing');
  const [applications, setApplications] = useState<EnrollmentApplication[]>([]);
  const [searchId, setSearchId] = useState('');
  const [searchResult, setSearchResult] = useState<EnrollmentApplication | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Simple admin check based on email from context
        if (user.email === 'nguyenvuongthuan87@gmail.com') {
          setIsAdmin(true);
        } else {
          // Check firestore for role
          try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            if (userDoc.exists() && userDoc.data().role === 'admin') {
              setIsAdmin(true);
            } else {
              setIsAdmin(false);
            }
          } catch (e) {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Applications Listener (Admin only)
  useEffect(() => {
    if (!isAdmin) {
      setApplications([]);
      return;
    }

    const q = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as EnrollmentApplication[];
      setApplications(apps);
    }, (error) => {
      console.error("Error fetching applications:", error);
    });

    return () => unsubscribe();
  }, [isAdmin]);

  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setView('landing');
  };

  const handleEnrollSubmit = async (data: any) => {
    try {
      const appData = {
        ...data,
        status: ApplicationStatus.PENDING,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      const docRef = await addDoc(collection(db, 'applications'), appData);
      alert(`Hồ sơ đã được gửi thành công! Mã hồ sơ của bạn là: ${docRef.id}`);
      setView('landing');
    } catch (error) {
      console.error("Error submitting application:", error);
      alert("Có lỗi xảy ra khi gửi hồ sơ. Vui lòng thử lại.");
    }
  };

  const handleSearch = async () => {
    if (!searchId) return;
    setIsSearching(true);
    try {
      // Try searching by ID first
      const docRef = doc(db, 'applications', searchId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setSearchResult({ id: docSnap.id, ...docSnap.data() } as EnrollmentApplication);
      } else {
        // Try searching by personalId
        const q = query(collection(db, 'applications'), where('studentInfo.personalId', '==', searchId));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const firstDoc = querySnapshot.docs[0];
          setSearchResult({ id: firstDoc.id, ...firstDoc.data() } as EnrollmentApplication);
        } else {
          setSearchResult(null);
        }
      }
    } catch (error) {
      console.error("Search failed:", error);
      setSearchResult(null);
    } finally {
      setIsSearching(false);
    }
  };

  const updateStatus = async (id: string, status: ApplicationStatus) => {
    try {
      const docRef = doc(db, 'applications', id);
      await updateDoc(docRef, { 
        status, 
        updatedAt: Date.now() 
      });
    } catch (error) {
      console.error("Update status failed:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans">
      {view === 'landing' && (
        <LandingPage 
          onStartEnrollment={() => setView('enroll')} 
          onViewStatus={() => setView('status')}
        />
      )}

      {view === 'enroll' && (
        <EnrollmentForm 
          onCancel={() => setView('landing')} 
          onSubmit={handleEnrollSubmit}
        />
      )}

      {view === 'admin' && (
        isAdmin ? (
          <AdminDashboard 
            applications={applications} 
            onUpdateStatus={updateStatus}
            onLogout={handleLogout}
          />
        ) : (
          <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
            <div className="max-w-md w-full bg-white p-8 rounded-[2rem] shadow-xl text-center border border-slate-100">
              <GraduationCap className="w-16 h-16 text-blue-600 mx-auto mb-6" />
              <h2 className="text-2xl font-serif font-medium mb-4">Đăng nhập Quản trị</h2>
              <p className="text-slate-600 mb-8">Vui lòng đăng nhập bằng tài khoản Google của giáo viên để truy cập hệ thống quản lý.</p>
              <button 
                onClick={handleLogin}
                className="w-full py-4 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
              >
                Đăng nhập với Google
              </button>
              <button 
                onClick={() => setView('landing')}
                className="mt-4 text-slate-400 hover:text-slate-600 text-sm"
              >
                Quay lại trang chủ
              </button>
            </div>
          </div>
        )
      )}

      {view === 'status' && (
        <div className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
          <div className="max-w-md w-full bg-white rounded-[2rem] shadow-xl p-8 border border-slate-100">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-serif font-medium">Tra cứu hồ sơ</h2>
              <button onClick={() => setView('landing')} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Nhập mã hồ sơ hoặc mã định danh</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchId}
                    onChange={e => setSearchId(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="Ví dụ: APP001"
                  />
                  <button 
                    onClick={handleSearch}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {searchResult ? (
                <div className="mt-8 p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">Trạng thái:</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      searchResult.status === ApplicationStatus.APPROVED ? 'bg-green-100 text-green-700 border-green-200' :
                      searchResult.status === ApplicationStatus.REJECTED ? 'bg-red-100 text-red-700 border-red-200' :
                      'bg-amber-100 text-amber-700 border-amber-200'
                    }`}>
                      {searchResult.status}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium text-slate-900">{searchResult.studentInfo.fullName}</p>
                    <p className="text-xs text-slate-500">Mã hồ sơ: {searchResult.id}</p>
                  </div>
                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-xs text-slate-500 mb-2">Cập nhật lần cuối:</p>
                    <p className="text-sm text-slate-700">{new Date(searchResult.updatedAt).toLocaleString('vi-VN')}</p>
                  </div>
                </div>
              ) : searchId && !isSearching && (
                <div className="mt-8 p-6 rounded-2xl bg-red-50 border border-red-100 text-center">
                  <p className="text-sm text-red-600">Không tìm thấy hồ sơ với thông tin đã cung cấp.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Access Link (Hidden/Small) */}
      <div className="fixed bottom-4 right-4">
        <button 
          onClick={() => setView('admin')}
          className="text-[10px] text-slate-300 hover:text-slate-500 transition-colors uppercase tracking-widest"
        >
          Admin Access
        </button>
      </div>
    </div>
  );
}
