from rest_framework import permissions


class IsAdminOrCompanyOwner(permissions.BasePermission):
    """
    Custom permission to allow:
    - Admin users: full access to all objects
    - Company users: access only to their own company's data
    """

    def has_permission(self, request, view):
        # Allow authenticated users
        return request.user and request.user.is_authenticated

    def has_object_permission(self, request, view, obj):
        # Admin users have full access
        if request.user.is_staff:
            return True

        # For Company objects
        if hasattr(obj, "user"):
            return obj.user == request.user

        # For Worker objects
        if hasattr(obj, "company"):
            return obj.company.user == request.user

        # For Document objects (through worker)
        if hasattr(obj, "worker"):
            return obj.worker.company.user == request.user

        # Default deny
        return False


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission to allow:
    - Admin users: full access
    - Other users: read-only access
    """

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class IsCompanyOwner(permissions.BasePermission):
    """
    Custom permission to allow only company owners to access their data
    """

    def has_object_permission(self, request, view, obj):
        # For Company objects
        if hasattr(obj, "user"):
            return obj.user == request.user

        # For Worker objects
        if hasattr(obj, "company"):
            return obj.company.user == request.user

        # For Document objects (through worker)
        if hasattr(obj, "worker"):
            return obj.worker.company.user == request.user

        return False
