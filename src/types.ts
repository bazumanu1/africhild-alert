/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  PARENT = "PARENT",
  COMMUNITY = "COMMUNITY",
  POLICE = "POLICE",
  ORGANIZATION = "ORGANIZATION",
  ADMIN = "ADMIN"
}

export enum RiskLevel {
  CRITICAL = "CRITICAL",  // Red / immediate danger
  HIGH = "HIGH",          // Orange / under 12 hours
  MEDIUM = "MEDIUM",      // Amber
  LOW = "LOW"             // Yellow
}

export enum CaseStatus {
  REPORT_CREATED = "REPORT_CREATED",
  ALERT_ISSUED = "ALERT_ISSUED",
  INVESTIGATION_ACTIVE = "INVESTIGATION_ACTIVE",
  CHILD_LOCATED = "CHILD_LOCATED",
  CHILD_RECOVERED = "CHILD_RECOVERED",
  CASE_CLOSED = "CASE_CLOSED"
}

export interface Coordinates {
  lat: number;
  lng: number;
  label?: string;
}

export interface Sighting {
  id: string;
  caseId: string;
  reporterName: string;
  reporterPhone: string;
  timestamp: string;
  locationName: string;
  coordinates: Coordinates;
  description: string;
  imageUrl?: string;
  aiVerification?: {
    isVerified: boolean;
    confidenceScore: number; // 0 to 100
    details: string;
  };
}

export interface RouteNode {
  name: string;
  coordinates: Coordinates;
  probability: number; // 0 to 100
  type: "border" | "checkpoint" | "last_seen" | "predicted_location" | "bus_terminal";
  reason: string;
}

export interface ChildCase {
  id: string;
  fullName: string;
  nickname?: string;
  age: number;
  gender: string;
  height: string;
  weight: string;
  physicalDescription: string;
  specialNeeds?: string;
  medicalConditions?: string;
  imageUrl: string;
  lastSeenDate: string;
  lastSeenTime: string;
  lastSeenLocation: string;
  lastSeenCoordinates: Coordinates;
  circumstances: string;
  riskLevel: RiskLevel;
  status: CaseStatus;
  caseNumber: string;
  assignedOfficer?: string;
  assignedOfficerPhone?: string;
  alertRadiusKm: number;
  parentName: string;
  parentPhone: string;
  createdAt: string;
  aiValidation?: {
    imageQualityScore: number;
    duplicateCheck: "Passed" | "Flagged";
    suspiciousFlags: string[];
    riskClassificationDetails: string;
  };
  predictedRoutes?: RouteNode[];
}

export interface Volunteer {
  id: string;
  fullName: string;
  phone: string;
  county: string;
  isActive: boolean;
  assignedCaseId?: string;
  location: Coordinates;
}

export interface SecurityAgency {
  id: string;
  name: string;
  type: "Police" | "Hospitals" | "Child Welfare" | "Border Patrol";
  county: string;
  registrationNumber: string;
  isVerified: boolean;
}

export interface Message {
  id: string;
  senderName: string;
  senderRole: string;
  recipientId: string; // "all", "investigator", "volunteers" or specific case
  content: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "alert" | "sighting" | "system" | "recovery";
  timestamp: string;
  isRead: boolean;
  caseId?: string;
}

export interface SystemStats {
  casesOpened: number;
  casesClosed: number;
  averageRecoveryTimeHrs: number;
  activeVolunteers: number;
  verifiedSightings: number;
  responseRatePercent: number;
  countyStats: { county: string; cases: number; recovered: number }[];
}
