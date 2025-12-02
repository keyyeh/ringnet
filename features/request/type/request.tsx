interface RequestType {
    id: number;
    request_code: string;
    notes: string;
    status: 'pending' | 'approved' | 'rejected';
    request_date: string;
}

export interface ApprovalInfo {
  approver_name: string;
  approved_at: string;
  note: string;
}

export interface MaintenanceRequest {
  id: number;
  request_code: string;
  request_date: string;
  maintenance_reason: string;
  maintenance_details: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected';
  project_name: string;
  project_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  device_name: string;
  device_code: string;
  device_serial: string;
  approval_info?: ApprovalInfo;
}


export default RequestType;