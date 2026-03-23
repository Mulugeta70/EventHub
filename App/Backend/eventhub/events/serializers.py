from rest_framework import serializers
from .models import Event, Ticket, Location


class LocationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Location
        fields = ["id", "title", "address", "city", "state", "zipcode"]
        read_only_fields = ("id",)


class EventSerializer(serializers.ModelSerializer):
    location = LocationSerializer(required=False, allow_null=True)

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

    def _get_or_create_location(self, location_data):
        if location_data is None:
            return None

        location, _ = Location.objects.get_or_create(
            title=location_data.get("title", ""),
            address=location_data.get("address", ""),
            city=location_data.get("city", ""),
            state=location_data.get("state", ""),
            zipcode=location_data.get("zipcode", ""),
        )
        return location

    def create(self, validated_data):
        request = self.context["request"]
        location_data = validated_data.pop("location", None)
        location = self._get_or_create_location(location_data)

        return Event.objects.create(
            organizer=request.user,
            location=location,
            **validated_data,
        )

    def update(self, instance, validated_data):
        if "location" in validated_data:
            location_data = validated_data.pop("location")
            instance.location = self._get_or_create_location(location_data)

        return super().update(instance, validated_data)


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ("user", "event", "ticket_id", "created_at")
        read_only_fields = ("ticket_id", "created_at")