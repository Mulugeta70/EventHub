# from rest_framework import serializers
# from .models import Event, Ticket, Location


# class EventSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Event
#         fields = (
#             "event_id",
#             "title",
#             "description",
#             "datetime",
#             "location",
#             "capacity",
#             "organizer",
#             "created_at",
#         )
#         read_only_fields = ("event_id", "organizer", "created_at")

#     def validate_capacity(self, value):
#         if value < 1:
#             raise serializers.ValidationError("Capacity must be at least 1.")
#         return value

#     def create(self, validated_data):
#         request = self.context["request"]
#         return Event.objects.create(organizer=request.user, **validated_data)
    
#     def update(self, instance, validated_data):
#         if "location" in validated_data:
#             location_data = validated_data.pop("location")

#             if location_data is None:
#                 instance.location = None
#             else:
#                 location, _ = Location.objects.get_or_create(
#                     title=location_data.get("title", ""),
#                     city=location_data.get("city", ""),
#                     state=location_data.get("state", ""),
#                     defaults={
#                         "address": location_data.get("address", ""),
#                         "country": location_data.get("country", ""),
#                     },
#                 )
#                 instance.location = location

#         for attr, value in validated_data.items():
#             setattr(instance, attr, value)

#         instance.save()
#         return instance
    
#     # Overridden update should not be required
#     # No Event update should require custom logic
#     # It can be overriden here if needed

# class TicketSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Ticket
#         fields = (
#             "user",
#             "event",
#             "ticket_id",
#             "created_at"
#         )
#         read_only_fields = ("ticket_id", "created_at")
        
# class LocationSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Location
#         fields = ["id", "title", "address", "city", "state", "country"]








from rest_framework import serializers
from .models import Event, Ticket, Location


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["id", "title", "address", "city", "state", "zipcode"]


class EventSerializer(serializers.ModelSerializer):
    
    location_name = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    address = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    city = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    state = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )
    zipcode = serializers.CharField(
        write_only=True, required=False, allow_blank=True, default=""
    )

    location_detail = LocationSerializer(source="location", read_only=True)

    class Meta:
        model = Event
        fields = (
            "event_id",
            "title",
            "description",
            "datetime",
            "capacity",
            "organizer",
            "created_at",
            # write-only location fields
            "location_name",
            "address",
            "city",
            "state",
            "zipcode",
            # read-only nested location
            "location_detail",
        )
        read_only_fields = ("event_id", "organizer", "created_at")


    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError("Capacity must be at least 1.")
        return value


    def _resolve_location(self, validated_data):
        """
        Pop the flat location fields and get-or-create a Location instance.
        Returns None when all fields are blank.
        """
        location_name = validated_data.pop("location_name", "").strip()
        address = validated_data.pop("address", "").strip()
        city = validated_data.pop("city", "").strip()
        state = validated_data.pop("state", "").strip()
        zipcode = validated_data.pop("zipcode", "").strip()

        
        if not any([location_name, address, city, state, zipcode]):
            return None

        location, created = Location.objects.get_or_create(
            title=location_name,
            city=city,
            state=state,
            defaults={
                "address": address,
                "zipcode": zipcode,
            },
        )
        if not created:
            location.address = address
            location.zipcode = zipcode
            location.save()

        return location


    def create(self, validated_data):
        request = self.context["request"]
        location = self._resolve_location(validated_data)
        return Event.objects.create(
            organizer=request.user,
            location=location,
            **validated_data,
        )

    def update(self, instance, validated_data):
        location_fields = ["location_name", "address", "city", "state", "zipcode"]
        if any(f in validated_data for f in location_fields):
            instance.location = self._resolve_location(validated_data)
        else:
            for f in location_fields:
                validated_data.pop(f, None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = (
            "user",
            "event",
            "ticket_id",
            "created_at",
        )
        read_only_fields = ("ticket_id", "created_at")