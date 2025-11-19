import requests
from langchain_core.tools import tool
from pydantic import BaseModel, Field


class WeatherInput(BaseModel):
    """Input schema for the weather tool."""
    latitude: float = Field(description="The latitude of the location")
    longitude: float = Field(description="The longitude of the location")


@tool("get_current_weather", args_schema=WeatherInput)
def get_current_weather(latitude: float, longitude: float) -> dict:
    """Get the current weather at a location"""
    # Format the URL with proper parameter substitution
    url = f"https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&current=temperature_2m&hourly=temperature_2m&daily=sunrise,sunset&timezone=auto"

    try:
        # Make the API call
        response = requests.get(url)

        # Raise an exception for bad status codes
        response.raise_for_status()

        # Return the JSON response
        return response.json()

    except requests.RequestException as e:
        # Handle any errors that occur during the request
        print(f"Error fetching weather data: {e}")
        return {"error": str(e)}


# Export tools as a list for LangGraph agent
AVAILABLE_TOOLS = [get_current_weather]
