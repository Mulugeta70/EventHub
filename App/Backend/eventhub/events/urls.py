from django.urls import path
from .api_views import (
    Create_Event_View, 
    Delete_Event_View, 
    Get_All_Events, 
    Get_One_Event,
    Get_Search_Events, 
    Register_For_Event_View, 
    Get_My_Tickets, 
    Unregister_For_Event_View, 
    Get_My_Events_View, 
    Update_Event_View, 
    Get_Attendees_View, 
    Get_Event_Remaining_Capacity,
    GetTravelDirectionsView,
    Get_Calendar_Event_View,
    Get_Download_ICS_View
)

#from rest_framework_simplejwt.views import (
#    TokenObtainPairView,
#    TokenRefreshView,
#)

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

    # get
    path("<int:pk_event>/", Get_One_Event.as_view(),name="one_event"),
    
    # get
    path("get/<int:event_id>/attendees/", Get_Attendees_View.as_view(), name = "get_attendees"),
    
    # get
    path("<int:event_id>/remaining-capacity/", Get_Event_Remaining_Capacity.as_view(), name="event_remaining_capacity"),    
    
    # get
    path("search/", Get_Search_Events.as_view(), name="search_events"),
    
    # post 
    path("register/<int:event_id>/", Register_For_Event_View.as_view(), name="register"),
    
    # get
    path("my-tickets/", Get_My_Tickets.as_view(), name="my_tickets"),
    
    # post 
    path("unregister/<int:event_id>/", Unregister_For_Event_View.as_view(), name="unregister"),
    
    # get
    path("my/", Get_My_Events_View.as_view(),name="my_events"),

    # patch
    path("update/<int:pk>/", Update_Event_View.as_view(),name="update_event"),
    
    #post
    path("get-directions/<int:event_id>/",GetTravelDirectionsView.as_view(),name="google_directions"),
    
    # get
    path("<int:event_id>/save-event/", Get_Calendar_Event_View.as_view(), name="save_event"),
    
    # get
    path("<int:event_id>/ics/", Get_Download_ICS_View.as_view(), name="save_event_ics"),
    
    

]
