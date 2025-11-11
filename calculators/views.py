from django.shortcuts import render, redirect
from django.contrib.auth import login as auth_login
from django.contrib.auth.forms import UserCreationForm
from django.urls import reverse
from django.utils import timezone
import math
from django.http import JsonResponse
import json


def _add_history(request, calculator_type, input_data, result):
	"""Store a simple calculation record in the session."""
	calculations = request.session.get("calculations", [])
	calculations.insert(0, {
		"calculator_type": calculator_type,
		"input_data": input_data,
		"result": result,
		"timestamp": timezone.now().isoformat(),
	})
	# keep last 100
	request.session["calculations"] = calculations[:100]


def home(request):
	return render(request, "calculators/home.html")


def signup(request):
	if request.method == "POST":
		form = UserCreationForm(request.POST)
		if form.is_valid():
			user = form.save()
			auth_login(request, user)
			return redirect(reverse("home"))
	else:
		form = UserCreationForm()
	return render(request, "calculators/signup.html", {"form": form})


def age_calculator(request):
	age = None
	if request.method == "POST":
		dob = request.POST.get("dob")
		try:
			from datetime import datetime, date
			d = datetime.fromisoformat(dob).date()
			today = date.today()
			years = today.year - d.year - ((today.month, today.day) < (d.month, d.day))
			months = (today.month - d.month - (today.day < d.day)) % 12
			days = (today - d.replace(year=today.year if today.month >= d.month else today.year - 1)).days
			age = f"{years} years, {months} months, {days} days"
			_add_history(request, "Age Calculator", {"dob": dob}, age)
		except Exception:
			age = "Invalid date"
	return render(request, "calculators/age_calculator.html", {"age": age})


def basic_calculator(request):
	result = None
	if request.method == "POST":
		try:
			a = float(request.POST.get("num1", 0))
			b = float(request.POST.get("num2", 0))
			op = request.POST.get("operation")
			if op == "add":
				result = a + b
			elif op == "subtract":
				result = a - b
			elif op == "multiply":
				result = a * b
			elif op == "divide":
				result = "Infinity" if b == 0 else a / b
			_add_history(request, "Basic Calculator", {"num1": a, "num2": b, "op": op}, result)
		except Exception:
			result = "Error"
	return render(request, "calculators/basic_calculator.html", {"result": result})


def bmi_calculator(request):
	bmi = None
	category = None
	if request.method == "POST":
		try:
			height_cm = float(request.POST.get("height", 0))
			weight = float(request.POST.get("weight", 0))
			height_m = height_cm / 100.0
			bmi = weight / (height_m * height_m) if height_m > 0 else None
			if bmi is not None:
				if bmi < 18.5:
					category = "Underweight"
				elif bmi < 25:
					category = "Normal weight"
				elif bmi < 30:
					category = "Overweight"
				else:
					category = "Obesity"
			_add_history(request, "BMI Calculator", {"height_cm": height_cm, "weight": weight}, bmi)
		except Exception:
			bmi = None
	return render(request, "calculators/bmi_calculator.html", {"bmi": bmi, "category": category})


def percentage_calculator(request):
	result = None
	if request.method == "POST":
		try:
			value = float(request.POST.get("value", 0))
			total = float(request.POST.get("total", 0))
			result = (value / total) * 100 if total != 0 else None
			_add_history(request, "Percentage Calculator", {"value": value, "total": total}, result)
		except Exception:
			result = None
	return render(request, "calculators/percentage_calculator.html", {"result": result})


def loan_calculator(request):
	emi = None
	total_payable = None
	total_interest = None
	if request.method == "POST":
		try:
			P = float(request.POST.get("principal", 0))
			annual_rate = float(request.POST.get("interest_rate", 0))
			years = float(request.POST.get("loan_term", 0))
			n = int(years * 12)
			r = annual_rate / (12 * 100)
			if r == 0:
				emi = P / n if n > 0 else None
			else:
				emi = P * r * (1 + r) ** n / ((1 + r) ** n - 1) if n > 0 else None
			if emi is not None:
				total_payable = emi * n
				total_interest = total_payable - P
			_add_history(request, "Loan Calculator", {"principal": P, "rate": annual_rate, "years": years}, {"emi": emi, "total_payable": total_payable})
		except Exception:
			emi = None
	return render(request, "calculators/loan_calculator.html", {"emi": emi, "total_payable": total_payable, "total_interest": total_interest})


def scientific_calculator(request):
	result = None
	if request.method == "POST":
		try:
			num = float(request.POST.get("num", 0))
			op = request.POST.get("operation")
			if op == "power":
				power = float(request.POST.get("power", 2))
				result = num ** power
			elif op == "sqrt":
				result = math.sqrt(num) if num >= 0 else None
			elif op == "log":
				base = float(request.POST.get("base", 10))
				result = math.log(num, base) if num > 0 and base > 0 and base != 1 else None
			_add_history(request, "Scientific Calculator", {"num": num, "operation": op}, result)
		except Exception:
			result = None
	return render(request, "calculators/scientific_calculator.html", {"result": result})


def unit_converter(request):
	result = None
	if request.method == "POST":
		try:
			value = float(request.POST.get("value", 0))
			unit_type = request.POST.get("unit_type")
			from_unit = request.POST.get("from_unit")
			to_unit = request.POST.get("to_unit")
			# convert via base unit
			if unit_type == "length":
				# base: meters
				factors = {
					"cm": 0.01,
					"m": 1.0,
					"km": 1000.0,
					"inch": 0.0254,
					"ft": 0.3048,
					"mile": 1609.344,
				}
				result = value * factors.get(from_unit, 1) / factors.get(to_unit, 1)
			elif unit_type == "weight":
				# base: kilograms
				factors = {
					"mg": 1e-6,
					"g": 0.001,
					"kg": 1.0,
					"lb": 0.45359237,
					"oz": 0.0283495231,
				}
				result = value * factors.get(from_unit, 1) / factors.get(to_unit, 1)
			elif unit_type == "temperature":
				# handle common conversions
				def to_celsius(v, u):
					if u == "celsius":
						return v
					if u == "fahrenheit":
						return (v - 32) * 5.0 / 9.0
					if u == "kelvin":
						return v - 273.15
				def from_celsius(v, u):
					if u == "celsius":
						return v
					if u == "fahrenheit":
						return v * 9.0 / 5.0 + 32
					if u == "kelvin":
						return v + 273.15
				c = to_celsius(value, from_unit)
				result = from_celsius(c, to_unit)
			_add_history(request, "Unit Converter", {"value": value, "from": from_unit, "to": to_unit}, result)
		except Exception:
			result = None
	return render(request, "calculators/unit_converter.html", {"result": result})


def history(request):
	calculations = request.session.get("calculations", [])
	return render(request, "calculators/history.html", {"calculations": calculations})


def log_calc(request):
	"""AJAX endpoint: accept JSON {expression, result} and append to session history.
	Uses the existing _add_history helper to keep consistent history format.
	"""
	if request.method != 'POST':
		return JsonResponse({'status': 'method-not-allowed'}, status=405)
	try:
		payload = json.loads(request.body.decode('utf-8') or '{}')
		expression = payload.get('expression')
		result = payload.get('result')
		# store under a recognizable calculator_type
		_add_history(request, 'Smart Homepage', {'expression': expression}, result)
		return JsonResponse({'status': 'ok'})
	except Exception as exc:
		return JsonResponse({'status': 'error', 'message': str(exc)}, status=400)
