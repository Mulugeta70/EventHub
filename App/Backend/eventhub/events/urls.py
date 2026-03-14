from django.urls import path
from .api_views import Create_Event_View, Delete_Event_View, Get_All_Events, Register_For_Event_View, Unregister_For_Event_View, Get_My_Events_View, Update_Event_View 

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

""" Defines URL patterns for the events app, mapping endpoints to API views 
    for event
    - creation
    - deletion
    - fetching all events
    - fetching certain user's events
    - updating an event
"""
urlpatterns = [
    # post
    path("create/", Create_Event_View.as_view(), name="create"),
    
    # delete
    path("delete/<int:event_id>/", Delete_Event_View.as_view(), name="delete"),
    
    # get
    path("all/", Get_All_Events.as_view(),name="all_events"),
    
    # post 
    path("register/<int:event_id>/", Register_For_Event_View.as_view(), name="register"),
    
    # post 
    path("unregister/<int:event_id>/", Unregister_For_Event_View.as_view(), name="unregister"),

    # get
    path("my/", Get_My_Events_View.as_view(),name="my_events"),

    # patch
    path("update/<int:pk>/", Update_Event_View.as_view(),name="update_event"),

]