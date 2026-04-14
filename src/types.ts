/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Gender {
  MALE = 'Nam',
  FEMALE = 'Nữ',
  OTHER = 'Khác',
}

export interface StudentInfo {
  fullName: string;
  birthDate: string;
  gender: Gender;
  birthPlace: string;
  ethnicity: string;
  personalId: string; // Mã định danh cá nhân
}

export interface ParentInfo {
  fatherName: string;
  fatherPhone: string;
  motherName: string;
  motherPhone: string;
  address: string;
}

export interface DocumentUpload {
  type: string;
  url: string;
  name: string;
}

export enum ApplicationStatus {
  PENDING = 'Chờ duyệt',
  APPROVED = 'Đã duyệt',
  REJECTED = 'Từ chối',
  INCOMPLETE = 'Cần bổ sung',
}

export interface EnrollmentApplication {
  id?: string;
  studentInfo: StudentInfo;
  parentInfo: ParentInfo;
  documents: DocumentUpload[];
  status: ApplicationStatus;
  createdAt: number;
  updatedAt: number;
  notes?: string;
}
