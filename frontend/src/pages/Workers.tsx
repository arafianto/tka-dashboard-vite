import React, { useEffect, useState } from "react";
import { workersAPI, companiesAPI } from "@/lib/api";
import type { Worker, Company } from "@/types";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Workers: React.FC = () => {
    const [workers, setWorkers] = useState<Worker[]>([]);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterCompany, setFilterCompany] = useState("");
    const [filterStatus, setFilterStatus] = useState("");

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        passport_number: "",
        nationality: "",
        date_of_birth: "",
        gender: "M",
        company: "",
        position: "",
        department: "",
        phone: "",
        email: "",
        is_active: true,
    });

    useEffect(() => {
        fetchWorkers();
        fetchCompanies();
    }, []);

    const fetchWorkers = async () => {
        try {
            const data = await workersAPI.getAll();
            setWorkers(data.results || data);
        } catch (error) {
            console.error("Error fetching workers:", error);
        } finally {
            setIsLoading(false);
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
        setEditingWorker(null);
        setFormData({
            name: "",
            passport_number: "",
            nationality: "",
            date_of_birth: "",
            gender: "M",
            company: "",
            position: "",
            department: "",
            phone: "",
            email: "",
            is_active: true,
        });
        setShowModal(true);
    };

    const handleEdit = (worker: Worker) => {
        setEditingWorker(worker);
        setFormData({
            name: worker.name,
            passport_number: worker.passport_number,
            nationality: worker.nationality,
            date_of_birth: worker.date_of_birth,
            gender: worker.gender,
            company: worker.company.toString(),
            position: worker.position,
            department: worker.department || "",
            phone: worker.phone || "",
            email: worker.email || "",
            is_active: worker.is_active,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                company: parseInt(formData.company),
            };

            if (editingWorker) {
                await workersAPI.update(editingWorker.id, submitData);
            } else {
                await workersAPI.create(submitData);
            }
            setShowModal(false);
            fetchWorkers();
        } catch (error) {
            console.error("Error saving worker:", error);
            alert("Error saving worker. Please check all fields.");
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm("Are you sure you want to delete this worker?")) {
            try {
                await workersAPI.delete(id);
                fetchWorkers();
            } catch (error) {
                console.error("Error deleting worker:", error);
            }
        }
    };

    const handleExport = async () => {
        try {
            const blob = await workersAPI.exportCSV();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `workers_${new Date().toISOString().split("T")[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (error) {
            console.error("Error exporting:", error);
        }
    };

    const filteredWorkers = workers.filter((worker) => {
        const matchesSearch =
            worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            worker.passport_number
                .toLowerCase()
                .includes(searchTerm.toLowerCase());
        const matchesCompany = filterCompany
            ? worker.company.toString() === filterCompany
            : true;
        const matchesStatus = filterStatus
            ? worker.is_active.toString() === filterStatus
            : true;
        return matchesSearch && matchesCompany && matchesStatus;
    });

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
                        Workers
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Manage foreign workers (TKA)
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleExport} variant="outline">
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
                                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                        </svg>
                        Export CSV
                    </Button>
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
                        Add Worker
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle>Filters</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Search
                            </label>
                            <input
                                type="text"
                                placeholder="Name or passport..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md"
                            />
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
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Workers Table */}
            <Card>
                <CardHeader>
                    <CardTitle>
                        Workers List ({filteredWorkers.length})
                    </CardTitle>
                    <CardDescription>
                        Click on a worker to view details
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Name
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Passport
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Nationality
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Company
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Position
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase w-16">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {filteredWorkers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-4 py-8 text-center text-gray-500"
                                        >
                                            No workers found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredWorkers.map((worker) => (
                                        <tr
                                            key={worker.id}
                                            className="hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="font-medium text-gray-900">
                                                    {worker.name}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    Age: {worker.age}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {worker.passport_number}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {worker.nationality}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {worker.company_name}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {worker.position}
                                            </td>
                                            <td className="px-4 py-3">
                                                {worker.is_active ? (
                                                    <Badge variant="success">
                                                        Active
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="secondary">
                                                        Inactive
                                                    </Badge>
                                                )}
                                                {worker.has_expired_documents && (
                                                    <Badge
                                                        variant="destructive"
                                                        className="ml-1"
                                                    >
                                                        Expired Docs
                                                    </Badge>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        asChild
                                                    >
                                                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                                            <svg
                                                                className="w-5 h-5 text-gray-600"
                                                                fill="currentColor"
                                                                viewBox="0 0 24 24"
                                                            >
                                                                <circle
                                                                    cx="12"
                                                                    cy="5"
                                                                    r="2"
                                                                />
                                                                <circle
                                                                    cx="12"
                                                                    cy="12"
                                                                    r="2"
                                                                />
                                                                <circle
                                                                    cx="12"
                                                                    cy="19"
                                                                    r="2"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                handleEdit(
                                                                    worker,
                                                                )
                                                            }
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
                                                                    strokeWidth={
                                                                        2
                                                                    }
                                                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                                                />
                                                            </svg>
                                                            Edit Worker
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSeparator />
                                                        <DropdownMenuItem
                                                            onClick={() =>
                                                                handleDelete(
                                                                    worker.id,
                                                                )
                                                            }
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
                                                                    strokeWidth={
                                                                        2
                                                                    }
                                                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                                                />
                                                            </svg>
                                                            Delete Worker
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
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
                                {editingWorker ? "Edit Worker" : "Add Worker"}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    name: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Passport Number *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.passport_number}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    passport_number:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Nationality *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.nationality}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    nationality: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Date of Birth *
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={formData.date_of_birth}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    date_of_birth:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Gender *
                                        </label>
                                        <select
                                            value={formData.gender}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    gender: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        >
                                            <option value="M">Male</option>
                                            <option value="F">Female</option>
                                        </select>
                                    </div>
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
                                            <option value="">
                                                Select Company
                                            </option>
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
                                            Position *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.position}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    position: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Department
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.department}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    department: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Phone
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    phone: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    email: e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={formData.is_active}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                is_active: e.target.checked,
                                            })
                                        }
                                        className="mr-2"
                                    />
                                    <label className="text-sm font-medium">
                                        Active
                                    </label>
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
                                        {editingWorker ? "Update" : "Create"}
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

export default Workers;
