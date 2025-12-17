from django.urls import path
from .views import AdminLoginView, UserLoginView

urlpatterns = [
    path("login/", UserLoginView.as_view(), name="user-login"),
    path("admin/login/", AdminLoginView.as_view(), name="admin-login"),
]
