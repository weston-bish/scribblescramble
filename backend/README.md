To start server:
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload

cool docs:
http://127.0.0.1:8000/docs#/

freeze dependencies:
pip freeze > requirements.txt
