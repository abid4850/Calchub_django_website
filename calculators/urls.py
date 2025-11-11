from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("signup/", views.signup, name="signup"),
    path("age-calculator/", views.age_calculator, name="age_calculator"),
    path("basic-calculator/", views.basic_calculator, name="basic_calculator"),
    path("bmi-calculator/", views.bmi_calculator, name="bmi_calculator"),
    path("percentage-calculator/", views.percentage_calculator, name="percentage_calculator"),
    path("loan-calculator/", views.loan_calculator, name="loan_calculator"),
    path("scientific-calculator/", views.scientific_calculator, name="scientific_calculator"),
    path("unit-converter/", views.unit_converter, name="unit_converter"),
    path("log-calc/", views.log_calc, name="log_calc"),
    path("history/", views.history, name="history"),
]

