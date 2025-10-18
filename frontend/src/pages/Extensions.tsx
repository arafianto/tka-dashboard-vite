import React, { useEffect, useState } from "react";
import {
    extensionsAPI,
    workersAPI,
    documentsAPI,
    companiesAPI,
} from "@/lib/api";
import type { ExtensionProcess, Worker, Document, Company } from "@/types";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Extensions: React.FC = () => {
    const { user } = useAuth();
    const [extensions, setExtensions] = useState<ExtensionProcess[]>([]);
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [documents, setDocuments] = useState<Document[]>([]);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingExtension, setEditingExtension] =
        useState<ExtensionProcess | null>(null);
    const [filterStatus, setFilterStatus] = useState("");
    const [filterCompany, setFilterCompany] = useState("");

    const [formData, setFormData] = useState({
        company: "",
        worker: "",
        document: "",
        status: "draft",
        notes: "",
    });

    const statusOptions = [
        { value: "draft", label: "Draft", color: "bg-gray-500" },
        { value: "pending", label: "Pending Review", color: "bg-yellow-500" },
        { value: "approved", label: "Approved", color: "bg-blue-500" },
        { value: "completed", label: "Completed", color: "bg-green-500" },
        { value: "rejected", label: "Rejected", color: "bg-red-500" },
        { value: "cancelled", label: "Cancelled", color: "bg-gray-600" },
    ];

    useEffect(() => {
        fetchExtensions();
        fetchWorkers();
        fetchDocuments();
        fetchCompanies();
    }, []);

    const fetchExtensions = async () => {
        try {
            const data = await extensionsAPI.getAll();
            setExtensions(data.results || data);
        } catch (error) {
            console.error("Error fetching extensions:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchWorkers = async () => {
        try {
            const data = await workersAPI.getAll();
            setWorkers(data.results || data);
        } catch (error) {
            console.error("Error fetching workers:", error);
        }
    };

    const fetchDocuments = async () => {
        try {
            const data = await documentsAPI.getAll();
            setDocuments(data.results || data);
        } catch (error) {
            console.error("Error fetching documents:", error);
        }
    };

    const fetchCompanies = async () => {
        try {
            const data = await companiesAPI.getAll();
            setCompanies(data.results || data);
        } catch (error) {
            console.error("Error fetching companies:", error);
        }
    };

    const handleAdd = () => {
        setEditingExtension(null);
        setFormData({
            company: "",
            worker: "",
            document: "",
            status: "draft",
            notes: "",
        });
        setShowModal(true);
    };

    const handleEdit = (extension: ExtensionProcess) => {
        setEditingExtension(extension);
        setFormData({
            company: extension.company.toString(),
            worker: extension.worker.toString(),
            document: extension.document.toString(),
            status: extension.status,
            notes: extension.notes || "",
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const submitData = {
                company: parseInt(formData.company),
                worker: parseInt(formData.worker),
                document: parseInt(formData.document),
                status: formData.status,
                notes: formData.notes,
            };

            if (editingExtension) {
                await extensionsAPI.update(editingExtension.id, submitData);
            } else {
                await extensionsAPI.create(submitData);
            }
            setShowModal(false);
            fetchExtensions();
        } catch (error) {
            console.error("Error saving extension:", error);
            alert("Error saving extension process. Please check all fields.");
        }
    };

    const handleDelete = async (id: number) => {
        if (
            window.confirm(
                "Are you sure you want to delete this extension process?",
            )
        ) {
            try {
                await extensionsAPI.delete(id);
                fetchExtensions();
            } catch (error) {
                console.error("Error deleting extension:", error);
            }
        }
    };

    const handleSubmitForReview = async (id: number) => {
        if (window.confirm("Submit this extension process for review?")) {
            try {
                await extensionsAPI.submit(id);
                fetchExtensions();
            } catch (error) {
                console.error("Error submitting:", error);
            }
        }
    };

    const handleApprove = async (id: number) => {
        if (window.confirm("Approve this extension process?")) {
            try {
                await extensionsAPI.approve(id);
                fetchExtensions();
            } catch (error) {
                console.error("Error approving:", error);
            }
        }
    };

    const handleReject = async (id: number) => {
        const reason = prompt("Please provide a reason for rejection:");
        if (reason) {
            try {
                await extensionsAPI.reject(id, reason);
                fetchExtensions();
            } catch (error) {
                console.error("Error rejecting:", error);
            }
        }
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = statusOptions.find((s) => s.value === status);
        return (
            <Badge className={statusConfig?.color || "bg-gray-500"}>
                {statusConfig?.label || status}
            </Badge>
        );
    };

    const renderActionsDropdown = (extension: ExtensionProcess) => {
        const isAdmin = user?.is_staff;
        const canEdit =
            extension.status === "draft" || extension.status === "rejected";
        const canSubmit = extension.status === "draft";
        const canApprove = extension.status === "pending" && isAdmin;
        const canReject = extension.status === "pending" && isAdmin;

        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <svg
                            className="w-5 h-5 text-gray-600"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <circle cx="12" cy="5" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="12" cy="19" r="2" />
                        </svg>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {canSubmit && (
                        <>
                            <DropdownMenuItem
                                onClick={() =>
                                    handleSubmitForReview(extension.id)
                                }
                                className="cursor-pointer text-blue-600 focus:text-blue-600"
                            >
                                <svg
                                    className="w-4 h-4 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                    />
                                </svg>
                                Submit for Review
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    )}
                    {canApprove && (
                        <>
                            <DropdownMenuItem
                                onClick={() => handleApprove(extension.id)}
                                className="cursor-pointer text-green-600 focus:text-green-600"
                            >
                                <svg
                                    className="w-4 h-4 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                Approve
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    )}
                    {canReject && (
                        <>
                            <DropdownMenuItem
                                onClick={() => handleReject(extension.id)}
                                className="cursor-pointer text-orange-600 focus:text-orange-600"
                            >
                                <svg
                                    className="w-4 h-4 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                Reject
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    )}
                    {canEdit && (
                        <>
                            <DropdownMenuItem
                                onClick={() => handleEdit(extension)}
                                className="cursor-pointer"
                            >
                                <svg
                                    className="w-4 h-4 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                </svg>
                                Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                        </>
                    )}
                    <DropdownMenuItem
                        onClick={() => handleDelete(extension.id)}
                        className="cursor-pointer text-red-600 focus:text-red-600"
                    >
                        <svg
                            className="w-4 h-4 mr-2"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                        </svg>
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    };

    const filteredExtensions = extensions.filter((ext) => {
        const matchesStatus = filterStatus ? ext.status === filterStatus : true;
        const matchesCompany = filterCompany
            ? ext.company.toString() === filterCompany
            : true;
        return matchesStatus && matchesCompany;
    });

    const workerDocuments = documents.filter(
        (doc) => doc.worker.toString() === formData.worker,
    );

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        Extension Processes
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Manage document renewal and extension workflows
                    </p>
                </div>
                <Button onClick={handleAdd}>
                    <svg
                        className="w-4 h-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                        />
                    </svg>
                    New Extension Request
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardDescription>Total</CardDescription>
                        <CardTitle className="text-2xl">
                            {extensions.length}
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-yellow-200 bg-yellow-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Pending</CardDescription>
                        <CardTitle className="text-2xl text-yellow-600">
                            {
                                extensions.filter((e) => e.status === "pending")
                                    .length
                            }
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-blue-200 bg-blue-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Approved</CardDescription>
                        <CardTitle className="text-2xl text-blue-600">
                            {
                                extensions.filter(
                                    (e) => e.status === "approved",
                                ).length
                            }
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-green-200 bg-green-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Completed</CardDescription>
                        <CardTitle className="text-2xl text-green-600">
                            {
                                extensions.filter(
                                    (e) => e.status === "completed",
                                ).length
                            }
                        </CardTitle>
                    </CardHeader>
                </Card>
                <Card className="border-red-200 bg-red-50">
                    <CardHeader className="pb-2">
                        <CardDescription>Rejected</CardDescription>
                        <CardTitle className="text-2xl text-red-600">
                            {
                                extensions.filter(
                                    (e) => e.status === "rejected",
                                ).length
                            }
                        </CardTitle>
                    </CardHeader>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Status
                            </label>
                            <select
                                value={filterStatus}
                                onChange={(e) =>
                                    setFilterStatus(e.target.value)
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="">All Status</option>
                                {statusOptions.map((status) => (
                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Company
                            </label>
                            <select
                                value={filterCompany}
                                onChange={(e) =>
                                    setFilterCompany(e.target.value)
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="">All Companies</option>
                                {companies.map((company) => (
                                    <option key={company.id} value={company.id}>
                                        {company.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Extensions Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Extension Processes ({filteredExtensions.length})
                    </CardTitle>
                    <CardDescription>
                        Track document renewal and extension workflows
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        ID
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Worker
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Document
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Company
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Submitted
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Processing
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase w-16">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredExtensions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="px-4 py-8 text-center text-gray-500"
                                        >
                                            No extension processes found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredExtensions.map((extension) => (
                                        <tr
                                            key={extension.id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3 text-sm font-mono">
                                                #{extension.id}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <div className="font-medium">
                                                    {extension.worker_name}
                                                </div>
                                                <div className="text-gray-500 text-xs">
                                                    {extension.worker_passport}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                <Badge variant="outline">
                                                    {
                                                        extension.document_type_display
                                                    }
                                                </Badge>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    {extension.document_number}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {extension.company_name}
                                            </td>
                                            <td className="px-4 py-3">
                                                {getStatusBadge(
                                                    extension.status,
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {extension.submission_date
                                                    ? formatDate(
                                                          extension.submission_date,
                                                      )
                                                    : "-"}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {extension.processing_days > 0
                                                    ? `${extension.processing_days} days`
                                                    : "-"}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {renderActionsDropdown(
                                                    extension,
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-4">
                                {editingExtension
                                    ? "Edit Extension Process"
                                    : "New Extension Request"}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Company *
                                    </label>
                                    <select
                                        required
                                        value={formData.company}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                company: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                    >
                                        <option value="">Select Company</option>
                                        {companies.map((company) => (
                                            <option
                                                key={company.id}
                                                value={company.id}
                                            >
                                                {company.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Worker *
                                    </label>
                                    <select
                                        required
                                        value={formData.worker}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                worker: e.target.value,
                                                document: "",
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                    >
                                        <option value="">Select Worker</option>
                                        {workers.map((worker) => (
                                            <option
                                                key={worker.id}
                                                value={worker.id}
                                            >
                                                {worker.name} (
                                                {worker.passport_number})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Document *
                                    </label>
                                    <select
                                        required
                                        value={formData.document}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                document: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                        disabled={!formData.worker}
                                    >
                                        <option value="">
                                            Select Document
                                        </option>
                                        {workerDocuments.map((doc) => (
                                            <option key={doc.id} value={doc.id}>
                                                {doc.type_display} -{" "}
                                                {doc.number} (Expires:{" "}
                                                {formatDate(doc.expiry_date)})
                                            </option>
                                        ))}
                                    </select>
                                    {formData.worker &&
                                        workerDocuments.length === 0 && (
                                            <p className="text-sm text-yellow-600 mt-1">
                                                No documents found for this
                                                worker
                                            </p>
                                        )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Status *
                                    </label>
                                    <select
                                        value={formData.status}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                status: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                    >
                                        {statusOptions.map((status) => (
                                            <option
                                                key={status.value}
                                                value={status.value}
                                            >
                                                {status.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Notes
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                notes: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                        rows={4}
                                        placeholder="Additional notes about the extension request..."
                                    />
                                </div>
                                <div className="flex gap-2 justify-end pt-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </Button>
                                    <Button type="submit">
                                        {editingExtension ? "Update" : "Create"}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Extensions;
