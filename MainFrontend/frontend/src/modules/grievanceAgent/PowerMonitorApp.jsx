import React, { useCallback, useEffect, useMemo, useState } from "react";
import "./module.css";
import { Sidebar, MobileBottomNav } from "./components/Sidebar.jsx";
import { TopBar } from "./components/TopBar.jsx";
import { ToastList, Modal } from "./components/SharedUI.jsx";
import { LoginView } from "./components/LoginView.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import { ComplaintsPage } from "./pages/ComplaintsPage.jsx";
import { TransformersPage } from "./pages/TransformersPage.jsx";
import { DivisionsPage } from "./pages/DivisionsPage.jsx";
import { MapPage } from "./pages/MapPage.jsx";
import { EmployeesPage } from "./pages/EmployeesPage.jsx";
import { AssignEmployeesPage } from "./pages/AssignEmployeesPage.jsx";
import { TransfersPage } from "./pages/TransfersPage.jsx";
import { ReportsFilesPage } from "./pages/ReportsFilesPage.jsx";
import { SettingsPage } from "./pages/SettingsPage.jsx";
import {
  DEFAULT_SETTINGS,
  DEMO_ASSIGNMENTS,
  DEMO_COMPLAINTS,
  DEMO_DIVISIONS,
  DEMO_EMPLOYEES,
  DEMO_FILES,
  DEMO_INSTRUCTIONS,
  DEMO_TRANSFERS,
} from "./data/seedData.js";
import {
  clearPortalState,
  downloadJson,
  isTransformerComplaint,
  isTransformerFailure,
  loadPortalState,
  nextId,
  nowStamp,
  savePortalState,
  todayISO,
} from "./utils/storage.js";

function createInitialState() {
  return {
    divisions: DEMO_DIVISIONS,
    complaints: DEMO_COMPLAINTS,
    employees: DEMO_EMPLOYEES,
    assignments: DEMO_ASSIGNMENTS,
    transfers: DEMO_TRANSFERS,
    instructions: DEMO_INSTRUCTIONS,
    files: DEMO_FILES,
    settings: DEFAULT_SETTINGS,
  };
}

export default function App({ embedded = false, page, onNavigate, onLogout } = {}) {
  const [state, setState] = useState(() => loadPortalState(createInitialState()));
  const [activePage, setActivePage] = useState(page || "dashboard");
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Cross-view selection state
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [complaintFilters, setComplaintFilters] = useState(null);
  const [assignComplaintId, setAssignComplaintId] = useState(null);
  const [transferComplaintId, setTransferComplaintId] = useState(null);
  const [focusDivisionId, setFocusDivisionId] = useState(null);
  const [focusEmployeeId, setFocusEmployeeId] = useState(null);
  const [showNewComplaintModal, setShowNewComplaintModal] = useState(false);

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Listen for Google Maps Platform quota / auth failures (Section 8 Case A)
  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuota);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuota);
  }, []);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    const res = savePortalState(state);
    if (!res.ok) {
      addToast(res.error, "warning");
    }
  }, [state, addToast]);

  const slaWarningHours = Number(state.settings.slaWarningHours) || 4;

  const navCounts = useMemo(
    () => ({
      complaints: state.complaints.filter((c) => c.status !== "Resolved").length,
      transformers: state.complaints.filter(
        (c) => isTransformerComplaint(c) && c.status !== "Resolved"
      ).length,
      employees: state.employees.filter((e) => e.availability === "Available").length,
      transfers: state.instructions.filter((i) => !i.acknowledged).length || undefined,
    }),
    [state.complaints, state.employees, state.instructions]
  );

  const handleNavigate = (pageId) => {
    if (pageId === "logout") {
      if (embedded) {
        if (onLogout) onLogout();
        return;
      }
      setShowLogoutModal(true);
      return;
    }
    if (pageId !== "complaints") {
      setSelectedComplaintId(null);
      setComplaintFilters(null);
    }
    if (pageId !== "divisions") setFocusDivisionId(null);
    if (pageId !== "employees") setFocusEmployeeId(null);
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (onNavigate) onNavigate(pageId);
  };

  // Keep the embedded view in sync with the unified router page prop.
  useEffect(() => {
    if (embedded && page && page !== activePage) {
      setActivePage(page);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, embedded]);

  const openComplaintAnalysis = (complaintId) => {
    setSelectedComplaintId(complaintId);
    setActivePage("complaints");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (onNavigate) onNavigate("complaints");
  };

  const openFilteredComplaints = (filters) => {
    setSelectedComplaintId(null);
    setComplaintFilters({ ...filters });
    setActivePage("complaints");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (onNavigate) onNavigate("complaints");
  };

  const handleForwardAssign = (complaintId) => {
    setAssignComplaintId(complaintId);
    setActivePage("assign");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (onNavigate) onNavigate("assign");
  };

  const handleForwardTransfer = (complaintId) => {
    setTransferComplaintId(complaintId);
    setActivePage("transfers");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (onNavigate) onNavigate("transfers");
  };

  // --- Shared closure state resolver (Resolved ONLY when both confirm) ---
  const applyClosureUpdate = useCallback(
    (complaintId, updater, toastMsg, toastType = "success") => {
      setState((prev) => {
        const target = prev.complaints.find((c) => c.id === complaintId);
        if (!target) return prev;
        const wasResolved = target.status === "Resolved";

        const nextPatch = updater(target);
        const nowResolved =
          Boolean(nextPatch.workerConfirmed) && nextPatch.consumerConfirmed === "solved";
        const nextStatus = nowResolved
          ? "Resolved"
          : nextPatch.consumerConfirmed === "not_fixed"
          ? "Reopened"
          : "Awaiting Confirmation";

        const updatedComplaints = prev.complaints.map((c) => {
          if (c.id !== complaintId) return c;
          return {
            ...c,
            workerConfirmed: nextPatch.workerConfirmed,
            consumerConfirmed: nextPatch.consumerConfirmed,
            status: nextStatus,
            resolutionHours: nowResolved ? c.resolutionHours || 6 : c.resolutionHours,
            history: [...(c.history || []), { date: todayISO(), action: nextPatch.historyAction }],
          };
        });

        let updatedAssignments = prev.assignments;
        let updatedEmployees = prev.employees;

        if (!wasResolved && nowResolved && target.assignedEmployeeId) {
          updatedAssignments = prev.assignments.map((a) =>
            a.complaintId === complaintId && a.status === "Active"
              ? { ...a, status: "Completed" }
              : a
          );
          updatedEmployees = prev.employees.map((e) => {
            if (e.id !== target.assignedEmployeeId) return e;
            const nextPending = Math.max(0, e.pendingCount - 1);
            return {
              ...e,
              pendingCount: nextPending,
              completedCount: e.completedCount + 1,
              availability:
                nextPending === 0 && e.availability !== "Inactive" ? "Available" : e.availability,
            };
          });
        } else if (wasResolved && !nowResolved && target.assignedEmployeeId) {
          // Reopened after "Not fixed"
          updatedAssignments = prev.assignments.map((a) =>
            a.complaintId === complaintId && a.status === "Completed"
              ? { ...a, status: "Active" }
              : a
          );
          updatedEmployees = prev.employees.map((e) => {
            if (e.id !== target.assignedEmployeeId) return e;
            return {
              ...e,
              pendingCount: e.pendingCount + 1,
              completedCount: Math.max(0, e.completedCount - 1),
              availability: e.availability === "Available" ? "Assigned" : e.availability,
            };
          });
        }

        return {
          ...prev,
          complaints: updatedComplaints,
          assignments: updatedAssignments,
          employees: updatedEmployees,
        };
      });
      if (toastMsg) addToast(toastMsg, toastType);
    },
    [addToast]
  );

  const handleWorkerConfirmDone = (complaintId) => {
    const target = state.complaints.find((c) => c.id === complaintId);
    const consumerReady = target?.consumerConfirmed === "solved";
    applyClosureUpdate(
      complaintId,
      (c) => ({
        workerConfirmed: true,
        consumerConfirmed: c.consumerConfirmed === "not_fixed" ? "pending" : c.consumerConfirmed,
        historyAction:
          c.consumerConfirmed === "solved"
            ? "Field worker marked 'Work done' (both confirmed). Complaint Resolved."
            : "Field worker marked 'Work done'. Awaiting consumer confirmation ('Solved' or 'Not fixed').",
      }),
      consumerReady
        ? `${complaintId} Resolved (both Worker and Consumer confirmed).`
        : `${complaintId}: Worker marked 'Work done'. Waiting for Consumer confirmation.`
    );
  };

  const handleConsumerConfirmSolved = (complaintId) => {
    const target = state.complaints.find((c) => c.id === complaintId);
    const workerReady = Boolean(target?.workerConfirmed);
    applyClosureUpdate(
      complaintId,
      (c) => ({
        workerConfirmed: Boolean(c.workerConfirmed),
        consumerConfirmed: "solved",
        historyAction: c.workerConfirmed
          ? "Consumer confirmed 'Solved' (both confirmed). Complaint Resolved."
          : "Consumer confirmed 'Solved'. Waiting for field worker to mark 'Work done'.",
      }),
      workerReady
        ? `${complaintId} Resolved (both Consumer and Worker confirmed).`
        : `${complaintId}: Consumer marked 'Solved'. Waiting for Field Worker 'Work done'.`
    );
  };

  const handleConsumerConfirmNotFixed = (complaintId) => {
    applyClosureUpdate(
      complaintId,
      () => ({
        workerConfirmed: false,
        consumerConfirmed: "not_fixed",
        historyAction: "Consumer reported 'Not fixed'. Complaint reopened for corrective field action.",
      }),
      `${complaintId} reopened — Consumer reported 'Not fixed'.`,
      "warning"
    );
  };

  // --- Complaint Mutations ---
  const handleAddComplaint = (formData) => {
    const newId = nextId("CMP-2026-", state.complaints, 3);
    const div = state.divisions.find((d) => d.id === formData.divisionId);
    const z = div?.mapZone || { x: 46, y: 46, w: 18, h: 18 };
    const randX = Math.round(z.x + 4 + Math.random() * Math.max(4, z.w - 8));
    const randY = Math.round(z.y + 4 + Math.random() * Math.max(4, z.h - 8));
    const center = div?.center || { lat: 20.2961, lng: 85.8245 };
    const latOffset = (Math.random() - 0.5) * 0.08;
    const lngOffset = (Math.random() - 0.5) * 0.08;
    const forcedPriority = isTransformerFailure(formData) ? "Critical" : formData.priority;

    const newRecord = {
      id: newId,
      ...formData,
      priority: forcedPriority,
      submittedDate: todayISO(),
      submittedAt: new Date().toISOString(),
      status: "Pending",
      verified: false,
      workerConfirmed: false,
      consumerConfirmed: "pending",
      assignedEmployeeId: null,
      assignmentId: null,
      resolutionHours: null,
      coords: {
        x: randX,
        y: randY,
        lat: Number((center.lat + latOffset).toFixed(4)),
        lng: Number((center.lng + lngOffset).toFixed(4)),
      },
      remarks: [],
      inspectionNotes: [],
      history: [{ date: todayISO(), action: "Complaint registered in portal (Odisha DEMO DATA)." }],
    };

    setState((prev) => ({
      ...prev,
      complaints: [newRecord, ...prev.complaints],
    }));
    addToast(`Complaint ${newId} registered (${forcedPriority}).`);
    openComplaintAnalysis(newId);
  };

  const handleUpdateComplaint = (complaintId, patch, historyNote) => {
    setState((prev) => {
      const target = prev.complaints.find((c) => c.id === complaintId);
      if (!target) return prev;

      const merged = { ...target, ...patch };
      if (isTransformerFailure(merged)) {
        merged.priority = "Critical";
      }

      // Enforce dual-confirmation gate for Resolved
      if (
        patch.status === "Resolved" &&
        !(merged.workerConfirmed && merged.consumerConfirmed === "solved")
      ) {
        merged.status = "Awaiting Confirmation";
      }

      const updatedComplaints = prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        return {
          ...merged,
          history: historyNote
            ? [...(c.history || []), { date: todayISO(), action: historyNote }]
            : c.history,
        };
      });

      return {
        ...prev,
        complaints: updatedComplaints,
      };
    });
    if (historyNote) addToast(historyNote);
  };

  const handleAddRemark = (complaintId, text) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        const remark = {
          id: `RM-${Date.now()}`,
          author: prev.settings.agentName,
          date: todayISO(),
          text,
        };
        return {
          ...c,
          remarks: [remark, ...(c.remarks || [])],
          history: [...(c.history || []), { date: todayISO(), action: "Internal agent remark added." }],
        };
      }),
    }));
    addToast("Internal remark saved.");
  };

  const handleAddInspectionNote = (complaintId, author, text) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) => {
        if (c.id !== complaintId) return c;
        const note = {
          id: `IN-${Date.now()}`,
          author,
          date: todayISO(),
          text,
        };
        return {
          ...c,
          inspectionNotes: [note, ...(c.inspectionNotes || [])],
          history: [...(c.history || []), { date: todayISO(), action: `Inspection note logged by ${author}.` }],
        };
      }),
    }));
    addToast("Inspection note saved.");
  };

  // --- Employee Mutations ---
  const handleAddEmployee = (empData) => {
    const newId = nextId("EMP-", state.employees, 3);
    const newEmp = {
      id: newId,
      ...empData,
      assignedCount: 0,
      completedCount: 0,
      pendingCount: 0,
    };
    setState((prev) => ({
      ...prev,
      employees: [newEmp, ...prev.employees],
    }));
    addToast(`Added employee ${newEmp.name} (${newId}).`);
  };

  const handleUpdateEmployee = (empId, empData) => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) => (e.id === empId ? { ...e, ...empData } : e)),
    }));
    addToast(`Updated employee ${empId}.`);
  };

  // --- Assignment Mutations ---
  const handleAssignEmployee = ({ complaintId, employeeId, deadline, instructions, isReassign }) => {
    const newAsnId = nextId("ASN-", state.assignments, 4);
    const comp = state.complaints.find((c) => c.id === complaintId);
    const emp = state.employees.find((e) => e.id === employeeId);
    if (!comp || !emp) return newAsnId;

    const prevEmpId = comp.assignedEmployeeId;

    const newAssignment = {
      id: newAsnId,
      complaintId,
      employeeId,
      divisionId: comp.divisionId,
      assignedDate: todayISO(),
      deadline,
      instructions,
      status: "Active",
    };

    setState((prev) => {
      const updatedAssignments = [
        newAssignment,
        ...prev.assignments.map((a) =>
          isReassign && a.complaintId === complaintId && a.status === "Active"
            ? { ...a, status: "Reassigned" }
            : a
        ),
      ];

      const updatedEmployees = prev.employees.map((e) => {
        if (e.id === employeeId) {
          return {
            ...e,
            assignedCount: e.assignedCount + 1,
            pendingCount: e.pendingCount + 1,
            availability: e.availability === "Available" ? "Assigned" : e.availability,
          };
        }
        if (isReassign && prevEmpId && prevEmpId !== employeeId && e.id === prevEmpId) {
          const nextPending = Math.max(0, e.pendingCount - 1);
          return {
            ...e,
            pendingCount: nextPending,
            availability: nextPending === 0 && e.availability !== "Inactive" ? "Available" : e.availability,
          };
        }
        return e;
      });

      const updatedComplaints = prev.complaints.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status: "Assigned",
              workerConfirmed: false,
              consumerConfirmed: c.consumerConfirmed === "not_fixed" ? "pending" : c.consumerConfirmed,
              assignedEmployeeId: employeeId,
              assignmentId: newAsnId,
              deadline,
              history: [
                ...(c.history || []),
                {
                  date: todayISO(),
                  action: `${isReassign ? "Reassigned" : "Assigned"} to ${emp.name} (${newAsnId}).`,
                },
              ],
            }
          : c
      );

      return {
        ...prev,
        assignments: updatedAssignments,
        employees: updatedEmployees,
        complaints: updatedComplaints,
      };
    });

    addToast(`${complaintId} assigned to ${emp.name} (${newAsnId}).`);
    return newAsnId;
  };

  // --- Transfers & Files ---
  const handleCreateTransfer = (payload) => {
    const newId = nextId("TRF-", state.transfers, 3);
    const record = {
      id: newId,
      ...payload,
      dateTime: nowStamp(),
    };
    setState((prev) => ({
      ...prev,
      transfers: [record, ...prev.transfers],
    }));
    addToast(`Department transfer ${newId} logged (${record.status}).`);
  };

  const handleUpdateTransferStatus = (transferId, status) => {
    setState((prev) => ({
      ...prev,
      transfers: prev.transfers.map((t) => (t.id === transferId ? { ...t, status } : t)),
    }));
    addToast(`Transfer ${transferId} marked ${status}.`);
  };

  const handleAcknowledgeInstruction = (instructionId) => {
    setState((prev) => ({
      ...prev,
      instructions: prev.instructions.map((i) =>
        i.id === instructionId ? { ...i, acknowledged: true } : i
      ),
    }));
    addToast(`Instruction ${instructionId} acknowledged.`);
  };

  const handleSendFile = (payload) => {
    const newId = nextId("FIL-", state.files, 3);
    const record = {
      id: newId,
      ...payload,
      uploadedAt: nowStamp(),
      status: "Sent",
    };
    setState((prev) => ({
      ...prev,
      files: [record, ...prev.files],
    }));
    addToast(`Document ${newId} sent to ${payload.department} (demo localStorage).`);
  };

  const handleUpdateFileStatus = (fileId, status) => {
    setState((prev) => ({
      ...prev,
      files: prev.files.map((f) => (f.id === fileId ? { ...f, status } : f)),
    }));
    addToast(`File ${fileId} marked ${status}.`);
  };

  // --- Settings & Backup ---
  const handleSaveSettings = (newSettings) => {
    setState((prev) => ({
      ...prev,
      settings: newSettings,
    }));
    addToast("Account profile and settings saved.");
  };

  const handleExportBackup = () => {
    downloadJson(`PowerMonitor_Backup_${todayISO()}.json`, state);
    addToast("Full portal JSON backup exported.");
  };

  const handleImportBackup = (parsed) => {
    if (!parsed || !Array.isArray(parsed.complaints) || !Array.isArray(parsed.employees)) {
      addToast("Invalid backup JSON file.", "error");
      return;
    }
    setState({
      ...createInitialState(),
      ...parsed,
    });
    addToast("Backup restored successfully.");
  };

  const handleResetDemoData = () => {
    clearPortalState();
    setState(createInitialState());
    setSelectedComplaintId(null);
    setComplaintFilters(null);
    addToast("Portal restored to default Odisha DEMO DATA.");
  };

  const quotaBanner = gmpQuotaExceeded ? (
    <div className="gmp-quota-banner" role="alert">
      <span>
        Google Maps Platform quota reached. If you are the app owner, visit{" "}
        <a
          href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
          target="_blank"
          rel="noopener noreferrer"
        >
          maps developer site
        </a>{" "}
        for instructions to update your account.
      </span>
    </div>
  ) : null;

  if (!embedded && isLoggedOut) {
    return (
      <div className="module-grievance">
        {quotaBanner}
        <LoginView
          defaultEmail={state.settings.email}
          onLogin={() => {
            setIsLoggedOut(false);
            setActivePage("dashboard");
            addToast("Signed in to Power Monitor Grievance Agent Portal.");
          }}
        />
        <ToastList toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  return (
    <div className={`module-grievance${embedded ? " pm-embedded" : ""}`}>
      <div className="app-shell">
        {!embedded && (
          <Sidebar
            activePage={activePage}
            onNavigate={handleNavigate}
            counts={navCounts}
            agentName={state.settings.agentName}
            badgeId={state.settings.badgeId}
          />
        )}

        <div className="main-area">
          {quotaBanner}

          {!embedded && (
            <TopBar
              activePage={activePage}
              complaints={state.complaints}
              employees={state.employees}
              divisions={state.divisions}
              onSelectComplaint={openComplaintAnalysis}
              onSelectEmployee={(empId) => {
                setFocusEmployeeId(empId);
                setActivePage("employees");
                if (onNavigate) onNavigate("employees");
              }}
              onSelectDivision={(divId) => {
                setFocusDivisionId(divId);
                setActivePage("divisions");
                if (onNavigate) onNavigate("divisions");
              }}
              onNewComplaint={() => {
                setSelectedComplaintId(null);
                setActivePage("complaints");
                setShowNewComplaintModal(true);
                if (onNavigate) onNavigate("complaints");
              }}
            />
          )}

          <main className="content-viewport">
          {activePage === "dashboard" && (
            <DashboardPage
              complaints={state.complaints}
              divisions={state.divisions}
              slaWarningHours={slaWarningHours}
              onNavigate={handleNavigate}
              onOpenComplaint={openComplaintAnalysis}
              onFilterComplaints={openFilteredComplaints}
            />
          )}

          {activePage === "complaints" && (
            <ComplaintsPage
              key={JSON.stringify(complaintFilters || {})}
              complaints={state.complaints}
              divisions={state.divisions}
              employees={state.employees}
              slaWarningHours={slaWarningHours}
              selectedComplaintId={selectedComplaintId}
              initialFilters={complaintFilters}
              onSelectComplaint={setSelectedComplaintId}
              onClearSelected={() => setSelectedComplaintId(null)}
              onAddComplaint={handleAddComplaint}
              onUpdateComplaint={handleUpdateComplaint}
              onWorkerConfirmDone={handleWorkerConfirmDone}
              onConsumerConfirmSolved={handleConsumerConfirmSolved}
              onConsumerConfirmNotFixed={handleConsumerConfirmNotFixed}
              onAddRemark={handleAddRemark}
              onAddInspectionNote={handleAddInspectionNote}
              onForwardAssign={handleForwardAssign}
              onForwardTransfer={handleForwardTransfer}
              showNewModal={showNewComplaintModal}
              setShowNewModal={setShowNewComplaintModal}
            />
          )}

          {activePage === "transformers" && (
            <TransformersPage
              complaints={state.complaints}
              divisions={state.divisions}
              employees={state.employees}
              onOpenComplaint={openComplaintAnalysis}
              onUpdateComplaint={handleUpdateComplaint}
              onForwardAssign={handleForwardAssign}
            />
          )}

          {activePage === "divisions" && (
            <DivisionsPage
              key={focusDivisionId || "all"}
              complaints={state.complaints}
              divisions={state.divisions}
              employees={state.employees}
              initialDivisionId={focusDivisionId}
              onOpenComplaint={openComplaintAnalysis}
            />
          )}

          {activePage === "map" && (
            <MapPage
              complaints={state.complaints}
              divisions={state.divisions}
              onOpenComplaint={openComplaintAnalysis}
              onForwardAssign={handleForwardAssign}
            />
          )}

          {activePage === "employees" && (
            <EmployeesPage
              key={focusEmployeeId || "all"}
              employees={state.employees}
              divisions={state.divisions}
              assignments={state.assignments}
              complaints={state.complaints}
              initialEmployeeId={focusEmployeeId}
              onAddEmployee={handleAddEmployee}
              onUpdateEmployee={handleUpdateEmployee}
            />
          )}

          {activePage === "assign" && (
            <AssignEmployeesPage
              complaints={state.complaints}
              employees={state.employees}
              divisions={state.divisions}
              assignments={state.assignments}
              initialComplaintId={assignComplaintId}
              onVerifyComplaint={(id) =>
                handleUpdateComplaint(
                  id,
                  { verified: true, status: "Verified" },
                  "Complaint verified for dispatch."
                )
              }
              onAssignEmployee={handleAssignEmployee}
              onWorkerConfirmDone={handleWorkerConfirmDone}
              onConsumerConfirmSolved={handleConsumerConfirmSolved}
              onConsumerConfirmNotFixed={handleConsumerConfirmNotFixed}
              onOpenComplaint={openComplaintAnalysis}
            />
          )}

          {activePage === "transfers" && (
            <TransfersPage
              transfers={state.transfers}
              instructions={state.instructions}
              complaints={state.complaints}
              initialComplaintId={transferComplaintId}
              onCreateTransfer={handleCreateTransfer}
              onUpdateTransferStatus={handleUpdateTransferStatus}
              onAcknowledgeInstruction={handleAcknowledgeInstruction}
            />
          )}

          {activePage === "reports" && (
            <ReportsFilesPage
              complaints={state.complaints}
              divisions={state.divisions}
              employees={state.employees}
              assignments={state.assignments}
              files={state.files}
              onSendFile={handleSendFile}
              onUpdateFileStatus={handleUpdateFileStatus}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage
              settings={state.settings}
              onSaveSettings={handleSaveSettings}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onResetDemoData={handleResetDemoData}
            />
          )}

          <footer className="demo-footer-note">
            <span>POWER MONITOR – Grievance Agent Portal · Frontend-only demo using browser localStorage</span>
            <span>All complaints, Odisha map points, weather, load &amp; billing totals are DEMO DATA (not real model output)</span>
          </footer>
        </main>
      </div>

      {!embedded && (
        <MobileBottomNav activePage={activePage} onNavigate={handleNavigate} />
      )}

      <ToastList toasts={toasts} onDismiss={dismissToast} />

      {!embedded && showLogoutModal && (
        <Modal
          title="Sign Out of Power Monitor?"
          subtitle="Your demo records remain safely saved in browser localStorage."
          narrow
          onClose={() => setShowLogoutModal(false)}
          footer={
            <>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowLogoutModal(false)}>
                Stay Signed In
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  setShowLogoutModal(false);
                  setIsLoggedOut(true);
                }}
              >
                Confirm Logout
              </button>
            </>
          }
        >
          <p style={{ fontSize: 13.5, color: "#cbd5e1" }}>
            You can sign right back in anytime from the access screen.
          </p>
        </Modal>
      )}
      </div>
    </div>
  );
}
