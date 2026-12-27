from rest_framework.permissions import BasePermission


class IsStaffOnly(BasePermission):
    message = "Akses ini hanya diperuntukkan bagi pengurus staf."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )