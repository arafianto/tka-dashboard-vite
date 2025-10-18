import React, { useEffect, useState } from "react";
import { companiesAPI } from "@/lib/api";
import type { Company } from "@/types";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const Companies: React.FC = () => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCompany, setEditingCompany] = useState<Company | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterIndustry, setFilterIndustry] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        industry: "manufacturing",
        address: "",
        contact_person: "",
        contact_email: "",
        contact_phone: "",
    });

    const industries = [
        { value: "manufacturing", label: "Manufacturing" },
        { value: "construction", label: "Construction" },
        { value: "mining", label: "Mining" },
        { value: "agriculture", label: "Agriculture" },
        { value: "services", label: "Services" },
        { value: "technology", label: "Technology" },
        { value: "healthcare", label: "Healthcare" },
        { value: "education", label: "Education" },
        { value: "other", label: "Other" },
    ];

    useEffect(() => {
        fetchCompanies();
    }, []);

    const fetchCompanies = async () => {
        try {
            const data = await companiesAPI.getAll();
            setCompanies(data.results || data);
        } catch (error) {
            console.error("Error fetching companies:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingCompany(null);
        setFormData({
            name: "",
            industry: "manufacturing",
            address: "",
            contact_person: "",
            contact_email: "",
            contact_phone: "",
        });
        setShowModal(true);
    };

    const handleEdit = (company: Company) => {
        setEditingCompany(company);
        setFormData({
            name: company.name,
            industry: company.industry,
            address: company.address,
            contact_person: company.contact_person,
            contact_email: company.contact_email || "",
            contact_phone: company.contact_phone || "",
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingCompany) {
                await companiesAPI.update(editingCompany.id, formData);
            } else {
                await companiesAPI.create(formData);
            }
            setShowModal(false);
            fetchCompanies();
        } catch (error) {
            console.error("Error saving company:", error);
            alert("Error saving company. Please check all fields.");
        }
    };

    const handleDelete = async (id: number) => {
        if (
            window.confirm(
                "Are you sure you want to delete this company? This will also delete all associated workers and documents."
            )
        ) {
            try {
                await companiesAPI.delete(id);
                fetchCompanies();
            } catch (error) {
                console.error("Error deleting company:", error);
                alert("Error deleting company.");
            }
        }
    };

    const filteredCompanies = companies.filter((company) => {
        const matchesSearch = company.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());
        const matchesIndustry = filterIndustry
            ? company.industry === filterIndustry
            : true;
        return matchesSearch && matchesIndustry;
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
                        Companies
                    </h1>
                    <p className="text-gray-500 mt-1">
                        Manage companies employing foreign workers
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
                    Add Company
                </Button>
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
                                Search
                            </label>
                            <input
                                type="text"
                                placeholder="Company name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-3 py-2 border rounded-md"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Industry
                            </label>
                            <select
                                value={filterIndustry}
                                onChange={(e) =>
                                    setFilterIndustry(e.target.value)
                                }
                                className="w-full px-3 py-2 border rounded-md"
                            >
                                <option value="">All Industries</option>
                                {industries.map((ind) => (
                                    <option key={ind.value} value={ind.value}>
                                        {ind.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Companies Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCompanies.length === 0 ? (
                    <div className="col-span-3 text-center py-12 text-gray-500">
                        No companies found
                    </div>
                ) : (
                    filteredCompanies.map((company) => (
                        <Card key={company.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <CardTitle className="text-lg">
                                            {company.name}
                                        </CardTitle>
                                        <CardDescription className="mt-1">
                                            <Badge variant="outline">
                                                {industries.find(
                                                    (i) =>
                                                        i.value ===
                                                        company.industry
                                                )?.label || company.industry}
                                            </Badge>
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            Contact Person
                                        </p>
                                        <p className="text-sm text-gray-900">
                                            {company.contact_person}
                                        </p>
                                    </div>
                                    {company.contact_email && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">
                                                Email
                                            </p>
                                            <p className="text-sm text-gray-900">
                                                {company.contact_email}
                                            </p>
                                        </div>
                                    )}
                                    {company.contact_phone && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">
                                                Phone
                                            </p>
                                            <p className="text-sm text-gray-900">
                                                {company.contact_phone}
                                            </p>
                                        </div>
                                    )}
                                    <div className="pt-3 border-t">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">
                                                Total Workers:
                                            </span>
                                            <span className="font-semibold">
                                                {company.total_workers}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm mt-1">
                                            <span className="text-gray-500">
                                                Active Workers:
                                            </span>
                                            <span className="font-semibold text-green-600">
                                                {company.active_workers}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 pt-3">
                                        <Button
                                            onClick={() => handleEdit(company)}
                                            variant="outline"
                                            className="flex-1"
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            onClick={() =>
                                                handleDelete(company.id)
                                            }
                                            variant="destructive"
                                            className="flex-1"
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-4">
                                {editingCompany
                                    ? "Edit Company"
                                    : "Add Company"}
                            </h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Company Name *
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
                                        placeholder="PT Example Company"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Industry *
                                    </label>
                                    <select
                                        value={formData.industry}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                industry: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                    >
                                        {industries.map((ind) => (
                                            <option
                                                key={ind.value}
                                                value={ind.value}
                                            >
                                                {ind.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Address *
                                    </label>
                                    <textarea
                                        required
                                        value={formData.address}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                address: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                        rows={3}
                                        placeholder="Full company address"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">
                                        Contact Person *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.contact_person}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                contact_person: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border rounded-md"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.contact_email}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    contact_email:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                            placeholder="contact@company.com"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Phone
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.contact_phone}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    contact_phone:
                                                        e.target.value,
                                                })
                                            }
                                            className="w-full px-3 py-2 border rounded-md"
                                            placeholder="+62-21-1234567"
                                        />
                                    </div>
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
                                        {editingCompany ? "Update" : "Create"}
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

export default Companies;
