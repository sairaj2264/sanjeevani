from typing import NotRequired, TypedDict


class UserProfileFields(TypedDict):
    age: NotRequired[int]
    gender: NotRequired[str]
    height_feet: NotRequired[int]
    height_inches: NotRequired[int]
