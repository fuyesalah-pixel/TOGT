"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createServiceRequest,
  deleteServiceRequest,
  getRequestHistory,
  listServiceRequests,
  setRequestAmount,
  uploadRequestDocument,
  updateRequestStatus,
  type CreateServiceRequestPayload,
  type ServiceRequestListParams,
  type UpdateStatusPayload,
} from "@/lib/api/service-requests";

export function useServiceRequests(params?: ServiceRequestListParams) {
  return useQuery({
    queryKey: ["service-requests", params ?? {}],
    queryFn: () => listServiceRequests(params),
  });
}

export function useRequestHistory(id?: string) {
  return useQuery({
    queryKey: ["request-history", id],
    queryFn: () => getRequestHistory(id as string),
    enabled: !!id,
  });
}

export function useCreateServiceRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateServiceRequestPayload) => createServiceRequest(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["service-requests"] }),
  });
}

export function useUpdateRequestStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateStatusPayload }) =>
      updateRequestStatus(id, dto),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["request-history", variables.id] });
    },
  });
}

export function useSetRequestAmount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => setRequestAmount(id, amount),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["service-requests"] });
      queryClient.invalidateQueries({ queryKey: ["request-history", variables.id] });
    },
  });
}

export function useDeleteServiceRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteServiceRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["service-requests"] }),
  });
}

export function useUploadRequestDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) => uploadRequestDocument(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["service-requests"] }),
  });
}
